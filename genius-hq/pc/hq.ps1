# GENIUS DIGITAL HQ - program di PC yang ada OpenBot.
# Baca senarai agent dan mesej channel (baca sahaja), kemudian hantar ke Firebase supaya semua peranti dapat. Office tidak perlu dibuka di PC ini.
# Kunci OpenBot disimpan dalam folder program ini, disulitkan untuk pengguna Windows ini sahaja, dan tidak dihantar ke Firebase.
# Ia juga menyimpan keadaan pejabat (pejabat.md dan pejabat.jpg) dalam folder ini supaya agent di PC ini boleh membacanya.
param([int]$Port = 47821, [string]$Hulu = 'https://signal.openbot.run/v1/mcp/', [string]$Awan = 'https://firestore.googleapis.com/v1/', [string]$Rumah = 'https://genius-digital-hq.web.app/pc/hq.ps1', [int]$Selang = 8)
$Versi = 2
$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
$Asal = 'https://genius-digital-hq.web.app'
$Dok = $Awan + 'projects/genius-digital-hq/databases/(default)/documents/office/saluran'
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
[Net.ServicePointManager]::Expect100Continue = $false
$utf8 = New-Object Text.UTF8Encoding($false)
$Folder = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }
$FailKunci = Join-Path $Folder 'sambungan.dat'; $FailNama = Join-Path $Folder 'nama.json'

function Balas($r, [int]$kod, [string]$teks) {
  $b = $utf8.GetBytes($teks); $r.StatusCode = $kod; $r.ContentType = 'application/json; charset=utf-8'
  $r.ContentLength64 = $b.Length; $r.OutputStream.Write($b, 0, $b.Length); $r.OutputStream.Close()
}
function Ralat([string]$m, [bool]$tolak = $false) { return (@{ ralat = $m; tolak = $tolak } | ConvertTo-Json -Compress) }
function Simpan([string]$f, [byte[]]$b) { $s = $f + '.baru'; [IO.File]::WriteAllBytes($s, $b); Move-Item -LiteralPath $s -Destination $f -Force }   # tulis penuh dahulu, kemudian tukar nama
function Kini { return [long]([DateTime]::UtcNow - (New-Object DateTime 1970, 1, 1, 0, 0, 0, ([DateTimeKind]::Utc))).TotalMilliseconds }
function Potong($s, [int]$n) { $t = ("$s" -replace '[\x00-\x1f]+', ' ').Trim(); if ($t.Length -gt $n) { $t = $t.Substring(0, $n) }; return $t }

function Minta([string]$cara, [string]$url, [string]$isi, $kepala = @{}, [int]$tamat = 9000) {
  $q = [Net.HttpWebRequest][Net.WebRequest]::Create($url); $q.Method = $cara; $q.AllowAutoRedirect = $false; $q.Timeout = $tamat; $q.ReadWriteTimeout = $tamat
  $q.Accept = 'application/json, text/event-stream'; foreach ($k in $kepala.Keys) { $q.Headers.Add($k, $kepala[$k]) }
  if ($isi) { $q.ContentType = 'application/json'; $b = $utf8.GetBytes($isi); $q.ContentLength = $b.Length; $s = $q.GetRequestStream(); $s.Write($b, 0, $b.Length); $s.Close() }
  try { $j = $q.GetResponse() } catch { $x = $_.Exception; while ($x -and -not ($x -is [Net.WebException])) { $x = $x.InnerException }; if ($x -and $x.Response) { $j = $x.Response } else { throw } }
  try { return @{ kod = [int]$j.StatusCode; teks = (New-Object IO.StreamReader($j.GetResponseStream(), $utf8)).ReadToEnd() } } finally { $j.Close() }
}
# panggil satu alat OpenBot. Ralat yang dibaling: 'tolak' (kunci salah), 'tutup' (OpenBot tidak menjawab) atau 'lain'
function Alat($k, [string]$nama, $arg = @{}) {
  if (@('list_channels', 'list_agents', 'read_channel') -cnotcontains $nama) { throw 'lain' }
  $isi = @{ jsonrpc = '2.0'; id = 1; method = 'tools/call'; params = @{ name = $nama; arguments = $arg } } | ConvertTo-Json -Depth 6 -Compress
  try { $j = Minta 'POST' ($Hulu + $k.id) $isi @{ 'Authorization' = 'Bearer ' + $k.k; 'MCP-Protocol-Version' = '2025-11-25' } } catch { throw 'tutup' }
  if (@(401, 403, 404) -contains $j.kod) { throw 'tolak' }; if ($j.kod -ne 200) { throw 'tutup' }
  $t = $j.teks; if ($t -notmatch '^\s*\{') { $t = if ($t -match '(?m)^data: ?(.+?)\r?$') { $Matches[1] } else { throw 'lain' } }
  try { $o = $t | ConvertFrom-Json } catch { throw 'lain' }
  if ($o.error -or $o.result.isError) { throw 'lain' }; return $o.result.structuredContent
}
function Jenis($e) { $m = "$($e.Exception.Message)"; if (@('tolak', 'tutup', 'lain') -ccontains $m) { return $m }; return 'lain' }
function PilihChannel($s) { $L = @($s.channels | Where-Object { $_ }); $g = @($L | Where-Object { "$($_.name)" -match 'genius' }); if ($g.Count) { return $g[0] }; if ($L.Count) { return $L[0] }; return $null }

function BacaKunci {
  try { $s = ConvertTo-SecureString ([IO.File]::ReadAllText($FailKunci).Trim()); $o = (New-Object Management.Automation.PSCredential('hq', $s)).GetNetworkCredential().Password | ConvertFrom-Json; if ($o.id -and $o.k) { return @{ id = "$($o.id)"; k = "$($o.k)" } } } catch { }; return $null
}
function SimpanKunci($k) { $s = ConvertTo-SecureString ($k | ConvertTo-Json -Compress) -AsPlainText -Force; Simpan $FailKunci $utf8.GetBytes((ConvertFrom-SecureString $s)) }
function SimpanNama { Simpan $FailNama $utf8.GetBytes(($script:nama | ConvertTo-Json -Depth 4 -Compress)) }
function TambahNama($o) { if (-not $o) { return }; foreach ($p in @($o.PSObject.Properties)) { if ($p.Name -match '\A[A-Za-z0-9-]{8,64}\z' -and $p.Value.nama -and -not $script:nama.ContainsKey($p.Name)) { $script:nama[$p.Name] = @{ nama = (Potong $p.Value.nama 40); tugas = (Potong $p.Value.tugas 60) } } } }

# hasil bacaan: ahli dan 30 mesej terakhir, sebagai satu teks JSON
function Ambil($k) {
  $ch = PilihChannel (Alat $k 'list_channels'); if (-not $ch) { throw 'lain' }
  if ($script:kali % 5 -eq 0) { $beza = $false; try { foreach ($a in @((Alat $k 'list_agents').agents | Where-Object { $_ })) { $n = @{ nama = (Potong $a.name 40); tugas = (Potong $a.title 60) }; $l = $script:nama["$($a.id)"]; if (-not $l -or $l.nama -cne $n.nama -or $l.tugas -cne $n.tugas) { $script:nama["$($a.id)"] = $n; $beza = $true } } } catch { }; if ($beza) { SimpanNama } }
  $script:kali++
  $ms = @((Alat $k 'read_channel' @{ channelId = "$($ch.id)"; limit = 30 }).messages | Where-Object { $_ } | Sort-Object { [long]$_.sequence }); $ahli = @($ch.members | Where-Object { $_ } | Select-Object -First 60 | ForEach-Object { "$($_.agentId)" })
  # ahli yang kunci tak nampak namanya: padankan dengan nama penulis mesej
  $tiada = @($ahli | Where-Object { -not $script:nama.ContainsKey($_) }); $tahu = @($ahli | Where-Object { $script:nama.ContainsKey($_) } | ForEach-Object { $script:nama[$_].nama })
  $penulis = @($ms | ForEach-Object { "$($_.author)" } | Where-Object { $_ -and $tahu -cnotcontains $_ -and $_ -notmatch '^(you|owner|user|anda|bos)$' -and $_ -notmatch '^MCP' } | Select-Object -Unique)
  if ($tiada.Count -eq 1 -and $penulis.Count -eq 1) { $script:nama[$tiada[0]] = @{ nama = (Potong $penulis[0] 40); tugas = '' }; SimpanNama }
  $L = @($ahli | ForEach-Object { $n = $script:nama[$_]; [ordered]@{ id = $_; nama = $(if ($n -and $n.nama) { $n.nama } else { 'Agent ' + $_.Substring([Math]::Max(0, $_.Length - 4)).ToUpper() }); tugas = $(if ($n -and $n.tugas) { $n.tugas } else { 'Ahli baru' }); ketua = ($_ -ceq "$($ch.leadAgentId)") } })
  $M = @($ms | Where-Object { "$($_.text)".Trim() } | ForEach-Object { $t = "$($_.text)"; if ($t.Length -gt 2500) { $t = $t.Substring(0, 2500) }; $w = $_.createdAt; if ($w -is [DateTime]) { $w = $w.ToUniversalTime().ToString('o', [Globalization.CultureInfo]::InvariantCulture) }; [ordered]@{ siri = [long]$_.sequence; siapa = (Potong $_.author 60); teks = $t; masa = $(if ($w -is [string]) { $w } else { [long]$w }) } })
  return ([ordered]@{ ahli = $L; mesej = $M } | ConvertTo-Json -Depth 5 -Compress)
}
# tulis ke Firebase bila isi atau keadaan berubah, atau setiap minit sebagai tanda program ini hidup
function Hantar([string]$keadaan, [string]$isi) {
  $k = Kini; $sama = ($isi -ceq '' -or $isi -ceq $script:akhirIsi); if ($keadaan -ceq 'ok') { $script:pada = $k }
  if ($sama -and $keadaan -ceq $script:akhirKeadaan -and $k - $script:akhirHantar -lt 60000) { return }
  $f = [ordered]@{ keadaan = @{ stringValue = $keadaan }; hidup = @{ integerValue = "$k" } }; if ($script:pada) { $f.pada = @{ integerValue = "$($script:pada)" } }; if (-not $sama) { $f.isi = @{ stringValue = $isi } }
  $u = $Dok + '?' + ((@($f.Keys) | ForEach-Object { 'updateMask.fieldPaths=' + $_ }) -join '&')
  $j = Minta 'PATCH' $u (@{ fields = $f } | ConvertTo-Json -Depth 5 -Compress); if ($j.kod -ne 200) { throw 'awan' }
  if (-not $sama) { $script:akhirIsi = $isi }; $script:akhirKeadaan = $keadaan; $script:akhirHantar = $k
}
function Segar {
  if (-not $script:kunci) { return }
  $isi = ''; try { $isi = Ambil $script:kunci; $script:keadaan = 'ok' } catch { $script:keadaan = Jenis $_ }
  try { Hantar $script:keadaan $isi } catch { }
}
# kemas kini sendiri: ambil versi lebih baharu dari laman office sahaja, dan hanya jika fail itu lengkap dan sah
function KemasKini {
  if (-not $PSCommandPath) { return $false }
  try {
    $j = Minta 'GET' $Rumah ''; $t = $j.teks; if ($j.kod -ne 200 -or $t.Length -gt 200000 -or -not $t.StartsWith('# GENIUS DIGITAL HQ') -or $t -notmatch '(?m)^\$Versi = (\d+)\s*$' -or [int]$Matches[1] -le $Versi) { return $false }
    $r = $null; $x = $null; [void][Management.Automation.Language.Parser]::ParseInput($t, [ref]$x, [ref]$r); if ($r.Count) { return $false }
    Simpan $PSCommandPath $utf8.GetBytes($t); return $true
  } catch { return $false }
}
function MulaSemula {
  $a = $(if ($env:OS -eq 'Windows_NT') { '-NoProfile -WindowStyle Hidden -ExecutionPolicy RemoteSigned' } else { '-NoProfile' }) + ' -File "' + $PSCommandPath + '"'; if ($Port -ne 47821) { $a += " -Port $Port -Hulu $Hulu -Awan $Awan -Rumah $Rumah -Selang $Selang" }
  $p = @{ FilePath = (Get-Process -Id $PID).Path; ArgumentList = $a }; if ($env:OS -eq 'Windows_NT') { $p.WindowStyle = 'Hidden' }; Start-Process @p
}

$nama = @{}; try { TambahNama ([IO.File]::ReadAllText($FailNama) | ConvertFrom-Json) } catch { }
$kunci = BacaKunci; $keadaan = 'tiada'; $kali = 0; $pada = [long]0; $akhirIsi = ''; $akhirKeadaan = ''; $akhirHantar = [long]0; $giliran = [DateTime]::MinValue; $semak = [DateTime]::UtcNow.AddMinutes(1)

$l = New-Object Net.HttpListener; $l.Prefixes.Add("http://localhost:$Port/"); $dapat = $false
for ($i = 0; $i -lt 6 -and -not $dapat; $i++) { try { $l.Start(); $dapat = $true } catch { Start-Sleep -Seconds 1; $l = New-Object Net.HttpListener; $l.Prefixes.Add("http://localhost:$Port/") } }
if (-not $dapat) { exit 0 }   # sudah berjalan
$tunggu = $l.GetContextAsync()
while ($l.IsListening) {
  if ([DateTime]::UtcNow -ge $giliran) { Segar; $giliran = [DateTime]::UtcNow.AddSeconds($(if ($keadaan -ceq 'ok') { $Selang } else { [Math]::Max($Selang, 15) })) }
  if ([DateTime]::UtcNow -ge $semak) { $semak = [DateTime]::UtcNow.AddMinutes(30); if (KemasKini) { $l.Stop(); $l.Close(); MulaSemula; exit 0 } }
  if (-not $tunggu.Wait(500)) { continue }
  $c = $tunggu.Result; $tunggu = $l.GetContextAsync(); $q = $c.Request; $r = $c.Response
  try {
    $r.Headers.Add('Cache-Control', 'no-store'); $r.Headers.Add('Vary', 'Origin'); $r.Headers.Add('X-Content-Type-Options', 'nosniff')
    if (-not [Net.IPAddress]::IsLoopback($q.RemoteEndPoint.Address)) { Balas $r 403 (Ralat 'Komputer ini sahaja'); continue }
    if ($q.Headers['Origin'] -cne $Asal) { Balas $r 403 (Ralat 'Asal tidak dibenarkan'); continue }
    $r.Headers.Add('Access-Control-Allow-Origin', $Asal)
    if ($q.HttpMethod -eq 'OPTIONS') {
      $r.Headers.Add('Access-Control-Allow-Methods', 'POST'); $r.Headers.Add('Access-Control-Allow-Headers', 'content-type')
      $r.Headers.Add('Access-Control-Allow-Private-Network', 'true'); $r.Headers.Add('Access-Control-Max-Age', '600'); $r.StatusCode = 204; $r.Close(); continue
    }
    if ($q.HttpMethod -ne 'POST' -or $q.ContentLength64 -lt 2 -or $q.ContentLength64 -gt 900000) { Balas $r 400 (Ralat 'Permintaan tidak sah'); continue }
    $d = (New-Object IO.StreamReader($q.InputStream, $utf8)).ReadToEnd() | ConvertFrom-Json
    switch -CaseSensitive ($q.Url.AbsolutePath) {
      '/pejabat' {
        $t = "$($d.teks)"; if ($t.Length -lt 10 -or $t.Length -gt 30000 -or -not $t.StartsWith('# GENIUS DIGITAL HQ')) { Balas $r 400 (Ralat 'Permintaan tidak sah'); break }
        Simpan (Join-Path $Folder 'pejabat.md') $utf8.GetBytes($t)
        if ($d.gambar) { $g = [Convert]::FromBase64String("$($d.gambar)"); if ($g.Length -gt 1000 -and $g[0] -eq 255 -and $g[1] -eq 216) { Simpan (Join-Path $Folder 'pejabat.jpg') $g } }
        Balas $r 200 '{"ok":true}'
      }
      '/hal' { Balas $r 200 (@{ v = $Versi; ada = [bool]$kunci; keadaan = $keadaan } | ConvertTo-Json -Compress) }
      '/kunci' {
        $k = @{ id = "$($d.id)"; k = "$($d.k)" }; if ($k.id -notmatch '\Amcp-[A-Za-z0-9_-]{10,80}\z' -or $k.k -notmatch '\A[\x21-\x7e]{12,600}\z') { Balas $r 400 (Ralat 'Alamat atau kunci tak lengkap.'); break }
        $tutup = $false; $ch = $null
        try { $ch = PilihChannel (Alat $k 'list_channels'); if (-not $ch) { Balas $r 400 (Ralat 'Kunci betul, tapi tiada channel yang dikongsi. Tick channel Genius Digital HQ semasa buat sambungan.'); break } }
        catch { $s = Jenis $_; if ($s -ceq 'tolak') { Balas $r 400 (Ralat 'Kunci ditolak oleh OpenBot. Semak alamat dan kunci tu.' $true); break }; if ($s -ceq 'lain') { Balas $r 400 (Ralat 'OpenBot beri jawapan yang tak difahami.'); break }; $tutup = $true }
        TambahNama $d.nama; SimpanNama; SimpanKunci $k; $kunci = $k; $kali = 0; $giliran = [DateTime]::MinValue
        Balas $r 200 (@{ ada = $true; tutup = $tutup; channel = $(if ($ch) { Potong $ch.name 60 } else { '' }) } | ConvertTo-Json -Compress)
      }
      default { Balas $r 404 (Ralat 'Tiada') }
    }
  } catch { try { Balas $r 500 (Ralat 'Program PC tersangkut. Cuba lagi.') } catch { try { $r.Abort() } catch { } } }
}
