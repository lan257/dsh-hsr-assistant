$ErrorActionPreference = 'Stop'
$baseDir = Join-Path $env:ProgramFiles 'Citro Labs\ego lite\Application'
$ego = Get-ChildItem -Path "$baseDir\*\ego-browser.exe" -File |
  Where-Object { $_.Directory.Name -match '^\d+(\.\d+){1,3}$' } |
  Sort-Object { [version]$_.Directory.Name } -Descending | Select-Object -First 1 -ExpandProperty FullName
if (!$ego) { throw '未找到 ego-browser，请检查 ego lite 安装路径。' }
$guard = [Threading.Mutex]::new($false, 'Local\StarRailVisibleSync')
$locked = $false
try {
  try { $locked = $guard.WaitOne(0) } catch [Threading.AbandonedMutexException] { $locked = $true }
  if (!$locked) { throw '同步正在进行，请等待本轮结束。' }
  $module = ([uri](Join-Path $PSScriptRoot 'collect.mjs')).AbsoluteUri.Replace("'", '%27')
  $result = & $ego nodejs -e "await import('$module')" 2>&1
  if ($LASTEXITCODE -ne 0 -or !($result -match 'SNAPSHOT_OK')) {
    $detail = $result | Where-Object { $_ -match '^Error: [\p{IsCJKUnifiedIdeographs}].{0,64}$' } | Select-Object -First 1
    throw "同步失败，未确认有效新快照。请检查 ego 已登录、战绩页为英文、任务空间未被接管。$detail"
  }
  & $ego nodejs -e "await (await useTaskSpace('hsr-visible-sync')).finish({keep:[]})" 2>&1 | Out-Null
  if ($LASTEXITCODE -ne 0) { Write-Warning '已保存快照，未能关闭同步专用空间。' }
  Write-Output 'SNAPSHOT_OK'
} finally {
  if ($locked) { $guard.ReleaseMutex() }
  $guard.Dispose()
}
