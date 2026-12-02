param(
    [Parameter(Mandatory = $true)]
    [string]$ZipPath,
    [Parameter(Mandatory = $true)]
    [string]$OutputPath,
    [Parameter(Mandatory = $true)]
    [string]$Version
)

$ErrorActionPreference = 'Stop'
$zip = (Resolve-Path -LiteralPath $ZipPath).Path
$output = [System.IO.Path]::GetFullPath($OutputPath)
$releaseDirectory = Split-Path -Parent $output
$iexpress = Join-Path $env:SystemRoot 'System32\iexpress.exe'
$staging = Join-Path $releaseDirectory ('.installer-staging-' + [guid]::NewGuid().ToString('N'))

if (-not (Test-Path -LiteralPath $iexpress)) {
    throw "IExpress is required to build the Windows self-extracting installer: $iexpress"
}

New-Item -ItemType Directory -Path $staging | Out-Null
try {
    Copy-Item -LiteralPath $zip -Destination (Join-Path $staging 'payload.zip')

    $installScript = @'
$ErrorActionPreference = 'Stop'
try {
    $installRoot = if ($env:LANVERSE_INSTALL_DIR) {
        [System.IO.Path]::GetFullPath($env:LANVERSE_INSTALL_DIR)
    } else {
        Join-Path $env:LOCALAPPDATA 'Programs\LANVERSE'
    }

    New-Item -ItemType Directory -Path $installRoot -Force | Out-Null
    Expand-Archive -LiteralPath (Join-Path $PSScriptRoot 'payload.zip') -DestinationPath $installRoot -Force
    $app = Join-Path $installRoot 'LANVERSE\LANVERSE.exe'
    if (-not (Test-Path -LiteralPath $app)) {
        throw "The extracted LANVERSE application was not found at $app."
    }
    Start-Process -FilePath $app
} catch {
    Add-Type -AssemblyName System.Windows.Forms
    [System.Windows.Forms.MessageBox]::Show(
        $_.Exception.Message,
        'LANVERSE installation failed',
        [System.Windows.Forms.MessageBoxButtons]::OK,
        [System.Windows.Forms.MessageBoxIcon]::Error
    ) | Out-Null
    exit 1
}
'@
    Set-Content -LiteralPath (Join-Path $staging 'install.ps1') -Value $installScript -Encoding UTF8

    $sed = @"
[Version]
Class=IEXPRESS
SEDVersion=3
[Options]
PackagePurpose=InstallApp
ShowInstallProgramWindow=0
HideExtractAnimation=1
UseLongFileName=1
InsideCompressed=0
CAB_FixedSize=0
CAB_ResvCodeSigning=0
RebootMode=N
InstallPrompt=
DisplayLicense=
FinishMessage=
TargetName=$output
FriendlyName=LANVERSE v$Version Setup
AppLaunched=powershell.exe -NoProfile -ExecutionPolicy Bypass -File install.ps1
PostInstallCmd=<None>
AdminQuietInstCmd=
UserQuietInstCmd=
SourceFiles=SourceFiles
[Strings]
FILE0="payload.zip"
FILE1="install.ps1"
[SourceFiles]
SourceFiles0=$staging
[SourceFiles0]
%FILE0%=
%FILE1%=
"@
    $sedPath = Join-Path $staging 'installer.sed'
    Set-Content -LiteralPath $sedPath -Value $sed -Encoding ASCII

    $process = Start-Process -FilePath $iexpress -ArgumentList @('/N', '/Q', $sedPath) -Wait -PassThru
    if ($process.ExitCode -ne 0) {
        throw "IExpress failed to create the LANVERSE installer (exit code $($process.ExitCode))."
    }
    if (-not (Test-Path -LiteralPath $output)) {
        throw "IExpress reported success but did not create $output."
    }

    Write-Output "Created LANVERSE v$Version per-user installer: $output"
} finally {
    if (Test-Path -LiteralPath $staging) {
        Remove-Item -LiteralPath $staging -Recurse -Force
    }
}
