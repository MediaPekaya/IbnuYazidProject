# Pasang penghantar GENIUS DIGITAL HQ untuk pengguna Windows ini sahaja (tidak perlu admin).
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
$dir = Join-Path $env:LOCALAPPDATA 'GeniusHQ'; $fail = Join-Path $dir 'hq.ps1'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
Invoke-WebRequest -UseBasicParsing 'https://genius-digital-hq.web.app/pc/hq.ps1' -OutFile $fail
$ps = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$arg = '-NoProfile -WindowStyle Hidden -ExecutionPolicy RemoteSigned -File "' + $fail + '"'
$pintas = Join-Path ([Environment]::GetFolderPath('Startup')) 'Genius HQ.lnk'
$k = (New-Object -ComObject WScript.Shell).CreateShortcut($pintas)
$k.TargetPath = $ps; $k.Arguments = $arg; $k.WorkingDirectory = $dir; $k.WindowStyle = 7; $k.Description = 'Program GENIUS DIGITAL HQ (hantar mesej OpenBot ke office)'; $k.Save()
# hentikan salinan lama program ini sahaja, kemudian mulakan yang baru
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -like "*-File*$fail*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
Start-Process $ps -ArgumentList $arg -WindowStyle Hidden
Start-Sleep -Seconds 3
$ok = $false; try { $t = New-Object Net.Sockets.TcpClient; $t.Connect('localhost', 47821); $ok = $t.Connected; $t.Close() } catch { }
if ($ok) { 'SIAP: program Genius HQ sedang berjalan, hidup sendiri bila Windows dibuka, dan kemas kini sendiri.' } else { 'GAGAL: program tidak berjalan di port 47821.' }
