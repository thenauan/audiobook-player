; Nome do atalho do desinstalador no Menu Iniciar, no idioma escolhido no instalador
!macro uninstallShortcutName VAR
  StrCpy ${VAR} "Desinstalar Audiobook Player"
  StrCmp $LANGUAGE "1033" 0 +2
    StrCpy ${VAR} "Uninstall Audiobook Player"
  StrCmp $LANGUAGE "1049" 0 +2
    StrCpy ${VAR} "Удалить Audiobook Player"
  StrCmp $LANGUAGE "1025" 0 +2
    StrCpy ${VAR} "إلغاء تثبيت Audiobook Player"
!macroend

; ===== App já instalado =====
; Ao abrir o instalador, procura a instalação existente (mesmo appId) e a versão dela, e pergunta se
; atualiza (versão mais nova), reinstala (mesma versão) ou substitui (versão mais antiga), sempre na mesma
; pasta e para os mesmos usuários, em vez de instalar uma segunda cópia. A atualização automática do app
; roda o instalador em modo silencioso: aí não pergunta nada.
!include "WordFunc.nsh"
!ifndef BUILD_UNINSTALLER
  ; Só o instalador usa (no desinstalador, variável sem uso vira erro de compilação)
  Var installedVersion
  Var installedMessage
!endif

!macro customInit
  ${IfNot} ${Silent}
    StrCpy $installedVersion ""
    ReadRegStr $installedVersion HKCU "${UNINSTALL_REGISTRY_KEY}" "DisplayVersion"
    ${If} $installedVersion == ""
      ReadRegStr $installedVersion HKLM "${UNINSTALL_REGISTRY_KEY}" "DisplayVersion"
    ${EndIf}
    ${If} $installedVersion != ""
      ; $R9: 0 = mesma versão, 1 = a instalada é mais nova, 2 = este instalador é mais novo
      ${VersionCompare} "$installedVersion" "${VERSION}" $R9
      ${If} $R9 == "2"
        StrCpy $installedMessage "O ${PRODUCT_NAME} $installedVersion já está instalado neste computador.$\r$\n$\r$\nAtualizar para a versão ${VERSION}? Seus dados e ajustes continuam como estão."
        StrCmp $LANGUAGE "1033" 0 +2
          StrCpy $installedMessage "${PRODUCT_NAME} $installedVersion is already installed on this computer.$\r$\n$\r$\nUpdate to version ${VERSION}? Your data and settings stay as they are."
        StrCmp $LANGUAGE "1034" 0 +2
          StrCpy $installedMessage "${PRODUCT_NAME} $installedVersion ya está instalado en este equipo.$\r$\n$\r$\n¿Actualizar a la versión ${VERSION}? Tus datos y ajustes siguen igual."
        StrCmp $LANGUAGE "3082" 0 +2
          StrCpy $installedMessage "${PRODUCT_NAME} $installedVersion ya está instalado en este equipo.$\r$\n$\r$\n¿Actualizar a la versión ${VERSION}? Tus datos y ajustes siguen igual."
        StrCmp $LANGUAGE "1049" 0 +2
          StrCpy $installedMessage "${PRODUCT_NAME} $installedVersion уже установлен на этом компьютере.$\r$\n$\r$\nОбновить до версии ${VERSION}? Ваши данные и настройки сохранятся."
        StrCmp $LANGUAGE "1025" 0 +2
          StrCpy $installedMessage "${PRODUCT_NAME} $installedVersion مثبّت بالفعل على هذا الحاسوب.$\r$\n$\r$\nهل تريد التحديث إلى الإصدار ${VERSION}؟ تبقى بياناتك وإعداداتك كما هي."
      ${ElseIf} $R9 == "0"
        StrCpy $installedMessage "O ${PRODUCT_NAME} ${VERSION} já está instalado neste computador.$\r$\n$\r$\nInstalar de novo, substituindo os arquivos do app? Seus dados e ajustes continuam como estão."
        StrCmp $LANGUAGE "1033" 0 +2
          StrCpy $installedMessage "${PRODUCT_NAME} ${VERSION} is already installed on this computer.$\r$\n$\r$\nInstall it again, replacing the app files? Your data and settings stay as they are."
        StrCmp $LANGUAGE "1034" 0 +2
          StrCpy $installedMessage "${PRODUCT_NAME} ${VERSION} ya está instalado en este equipo.$\r$\n$\r$\n¿Instalarlo de nuevo, reemplazando los archivos de la app? Tus datos y ajustes siguen igual."
        StrCmp $LANGUAGE "3082" 0 +2
          StrCpy $installedMessage "${PRODUCT_NAME} ${VERSION} ya está instalado en este equipo.$\r$\n$\r$\n¿Instalarlo de nuevo, reemplazando los archivos de la app? Tus datos y ajustes siguen igual."
        StrCmp $LANGUAGE "1049" 0 +2
          StrCpy $installedMessage "${PRODUCT_NAME} ${VERSION} уже установлен на этом компьютере.$\r$\n$\r$\nУстановить заново, заменив файлы приложения? Ваши данные и настройки сохранятся."
        StrCmp $LANGUAGE "1025" 0 +2
          StrCpy $installedMessage "${PRODUCT_NAME} ${VERSION} مثبّت بالفعل على هذا الحاسوب.$\r$\n$\r$\nهل تريد تثبيته من جديد واستبدال ملفات التطبيق؟ تبقى بياناتك وإعداداتك كما هي."
      ${Else}
        StrCpy $installedMessage "Uma versão mais nova do ${PRODUCT_NAME} ($installedVersion) já está instalada neste computador.$\r$\n$\r$\nSubstituir pela versão ${VERSION}? Seus dados e ajustes continuam como estão."
        StrCmp $LANGUAGE "1033" 0 +2
          StrCpy $installedMessage "A newer version of ${PRODUCT_NAME} ($installedVersion) is already installed on this computer.$\r$\n$\r$\nReplace it with version ${VERSION}? Your data and settings stay as they are."
        StrCmp $LANGUAGE "1034" 0 +2
          StrCpy $installedMessage "Una versión más nueva de ${PRODUCT_NAME} ($installedVersion) ya está instalada en este equipo.$\r$\n$\r$\n¿Reemplazarla por la versión ${VERSION}? Tus datos y ajustes siguen igual."
        StrCmp $LANGUAGE "3082" 0 +2
          StrCpy $installedMessage "Una versión más nueva de ${PRODUCT_NAME} ($installedVersion) ya está instalada en este equipo.$\r$\n$\r$\n¿Reemplazarla por la versión ${VERSION}? Tus datos y ajustes siguen igual."
        StrCmp $LANGUAGE "1049" 0 +2
          StrCpy $installedMessage "На этом компьютере уже установлена более новая версия ${PRODUCT_NAME} ($installedVersion).$\r$\n$\r$\nЗаменить её версией ${VERSION}? Ваши данные и настройки сохранятся."
        StrCmp $LANGUAGE "1025" 0 +2
          StrCpy $installedMessage "إصدار أحدث من ${PRODUCT_NAME} ($installedVersion) مثبّت بالفعل على هذا الحاسوب.$\r$\n$\r$\nهل تريد استبداله بالإصدار ${VERSION}؟ تبقى بياناتك وإعداداتك كما هي."
      ${EndIf}
      MessageBox MB_YESNO|MB_ICONQUESTION|MB_TOPMOST "$installedMessage" IDYES +2
        Quit
    ${EndIf}
  ${EndIf}
!macroend

; Já instalado só para este usuário ou para todos: instala do mesmo jeito, sem perguntar de novo
; (escolher o outro modo criaria uma segunda cópia do app)
!macro customInstallMode
  ${If} $hasPerUserInstallation == "1"
    StrCpy $isForceCurrentInstall "1"
  ${ElseIf} $hasPerMachineInstallation == "1"
    StrCpy $isForceMachineInstall "1"
  ${EndIf}
!macroend

!macro customInstall
  ; Guarda o idioma escolhido no instalador para o app abrir nesse idioma na primeira vez
  FileOpen $0 "$INSTDIR\resources\installer-language.txt" w
  FileWrite $0 "$LANGUAGE"
  FileClose $0

  ; Atalho do desinstalador no Menu Iniciar (o desinstalador fica na pasta do programa)
  !insertmacro uninstallShortcutName $1
  CreateShortCut "$SMPROGRAMS\$1.lnk" "$INSTDIR\${UNINSTALL_FILENAME}" "" "$INSTDIR\${UNINSTALL_FILENAME}" 0
!macroend

!macro customUnInstall
  ; Apaga o atalho do desinstalador (em qualquer um dos idiomas do instalador)
  Delete "$SMPROGRAMS\Desinstalar Audiobook Player.lnk"
  Delete "$SMPROGRAMS\Uninstall Audiobook Player.lnk"
  Delete "$SMPROGRAMS\Удалить Audiobook Player.lnk"
  Delete "$SMPROGRAMS\إلغاء تثبيت Audiobook Player.lnk"
!macroend
