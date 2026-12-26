# GENIUS DIGITAL HQ - penghantar di PC ini.
# Dengar di localhost sahaja, terima permintaan dari laman office sahaja, dan hanya 3 alat bacaan OpenBot dibenarkan.
# Kunci tidak disimpan dan tidak direkod.
# Ia juga menyimpan keadaan pejabat (pejabat.md dan pejabat.jpg) dalam folder program ini supaya agent di PC ini boleh membacanya.
param([int]$Port = 47821, [string]$Hulu = 'https://signal.openbot.run/v1/mcp/')
$ErrorActionPreference = 'Stop'
$Asal = 'https://genius-digital-hq.web.app'
$Alat = @('list_channels', 'list_agents', 'read_channel')
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
$utf8 = New-Object Text.UTF8Encoding($false)
$Folder = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }

function Balas($r, [int]$kod, [string]$teks) {
  $b = $utf8.GetBytes($teks); $r.StatusCode = $kod; $r.ContentType = 'application/json; charset=utf-8'
  $r.ContentLength64 = $b.Length; $r.OutputStream.Write($b, 0, $b.Length); $r.OutputStream.Close()
}
function Ralat([string]$m) { return '{"error":{"message":"' + $m + '"}}' }

function Simpan([string]$nama, [byte[]]$b) {   # tulis penuh dahulu, kemudian tukar nama
  $f = Join-Path $Folder $nama; $s = $f + '.baru'; [IO.File]::WriteAllBytes($s, $b); Move-Item -LiteralPath $s -Destination $f -Force
}

function Tanya([string]$id, [string]$auth, [string]$isi) {
  $q = [Net.HttpWebRequest][Net.WebRequest]::Create($Hulu + $id)
  $q.Method = 'POST'; $q.ContentType = 'application/json'; $q.Accept = 'application/json, text/event-stream'
  $q.AllowAutoRedirect = $false; $q.Timeout = 18000; $q.ReadWriteTimeout = 18000
  $q.Headers.Add('Authorization', $auth); $q.Headers.Add('MCP-Protocol-Version', '2025-11-25')
  $b = $utf8.GetBytes($isi); $q.ContentLength = $b.Length; $s = $q.GetRequestStream(); $s.Write($b, 0, $b.Length); $s.Close()
  try { $j = $q.GetResponse() } catch { $x = $_.Exception; while ($x -and -not ($x -is [Net.WebException])) { $x = $x.InnerException }; if ($x -and $x.Response) { $j = $x.Response } else { throw } }
  try {
    $t = (New-Object IO.StreamReader($j.GetResponseStream(), $utf8)).ReadToEnd()
    if ("$($j.ContentType)" -match 'event-stream') { $t = if ($t -match '(?m)^data: ?(.+?)\r?$') { $Matches[1] } else { '' } }
    if ($t -notmatch '^\s*\{') { $t = Ralat 'Jawapan OpenBot tidak difahami' }
    return @([int]$j.StatusCode, $t)
  } finally { $j.Close() }
}

$l = New-Object Net.HttpListener; $l.Prefixes.Add("http://localhost:$Port/")
try { $l.Start() } catch { exit 0 }   # sudah berjalan
while ($l.IsListening) {
  $c = $l.GetContext(); $q = $c.Request; $r = $c.Response
  try {
    $r.Headers.Add('Cache-Control', 'no-store'); $r.Headers.Add('Vary', 'Origin'); $r.Headers.Add('X-Content-Type-Options', 'nosniff')
    if (-not [Net.IPAddress]::IsLoopback($q.RemoteEndPoint.Address)) { Balas $r 403 (Ralat 'Komputer ini sahaja'); continue }
    if ($q.Headers['Origin'] -cne $Asal) { Balas $r 403 (Ralat 'Asal tidak dibenarkan'); continue }
    $r.Headers.Add('Access-Control-Allow-Origin', $Asal)
    if ($q.HttpMethod -eq 'OPTIONS') {
      $r.Headers.Add('Access-Control-Allow-Methods', 'POST'); $r.Headers.Add('Access-Control-Allow-Headers', 'authorization, content-type, x-hq-mcp')
      $r.Headers.Add('Access-Control-Allow-Private-Network', 'true'); $r.Headers.Add('Access-Control-Max-Age', '600'); $r.StatusCode = 204; $r.Close(); continue
    }
    if ($q.HttpMethod -eq 'POST' -and $q.Url.AbsolutePath -ceq '/pejabat') {
      if ($q.ContentLength64 -lt 2 -or $q.ContentLength64 -gt 900000) { Balas $r 400 (Ralat 'Permintaan tidak sah'); continue }
      $d = (New-Object IO.StreamReader($q.InputStream, $utf8)).ReadToEnd() | ConvertFrom-Json; $t = "$($d.teks)"
      if ($t.Length -lt 10 -or $t.Length -gt 30000 -or -not $t.StartsWith('# GENIUS DIGITAL HQ')) { Balas $r 400 (Ralat 'Permintaan tidak sah'); continue }
      Simpan 'pejabat.md' $utf8.GetBytes($t)
      if ($d.gambar) { $g = [Convert]::FromBase64String("$($d.gambar)"); if ($g.Length -gt 1000 -and $g[0] -eq 255 -and $g[1] -eq 216) { Simpan 'pejabat.jpg' $g } }
      Balas $r 200 '{"ok":true}'; continue
    }
    if ($q.HttpMethod -ne 'POST' -or $q.ContentLength64 -lt 2 -or $q.ContentLength64 -gt 4096) { Balas $r 400 (Ralat 'Permintaan tidak sah'); continue }
    $id = "$($q.Headers['X-Hq-Mcp'])"; $auth = "$($q.Headers['Authorization'])"
    $d = (New-Object IO.StreamReader($q.InputStream, $utf8)).ReadToEnd() | ConvertFrom-Json
    if ($id -notmatch '\Amcp-[A-Za-z0-9_-]{10,80}\z' -or $auth -notmatch '\ABearer [\x21-\x7e]{12,600}\z' -or $Alat -cnotcontains "$($d.alat)") { Balas $r 400 (Ralat 'Permintaan tidak sah'); continue }
    $arg = @{}
    if ($d.alat -eq 'read_channel') {
      if ("$($d.arg.channelId)" -notmatch '\A[A-Za-z0-9-]{8,64}\z') { Balas $r 400 (Ralat 'Channel tidak sah'); continue }
      $n = 20; [void][int]::TryParse("$($d.arg.limit)", [ref]$n); $arg = @{ channelId = "$($d.arg.channelId)"; limit = [Math]::Max(1, [Math]::Min(50, $n)) }
    }
    $isi = @{ jsonrpc = '2.0'; id = 1; method = 'tools/call'; params = @{ name = "$($d.alat)"; arguments = $arg } } | ConvertTo-Json -Depth 6 -Compress
    $h = Tanya $id $auth $isi; Balas $r $h[0] $h[1]
  } catch { try { Balas $r 502 (Ralat 'OpenBot tidak dapat dihubungi') } catch { try { $r.Abort() } catch { } } }
}
