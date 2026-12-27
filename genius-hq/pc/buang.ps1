# Buang penghantar GENIUS DIGITAL HQ dari PC ini.
$dir = Join-Path $env:LOCALAPPDATA 'GeniusHQ'; $fail = Join-Path $dir 'hq.ps1'
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -like "*-File*$fail*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
Remove-Item (Join-Path ([Environment]::GetFolderPath('Startup')) 'Genius HQ.lnk') -ErrorAction SilentlyContinue
Remove-Item $fail, (Join-Path $dir 'pejabat.md'), (Join-Path $dir 'pejabat.jpg'), (Join-Path $dir 'sambungan.dat'), (Join-Path $dir 'nama.json') -ErrorAction SilentlyContinue; Remove-Item $dir -ErrorAction SilentlyContinue
'Dah dibuang.'
