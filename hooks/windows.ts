// The engine's player is macOS's afplay: on Windows $.audio.play plays nothing,
// and the song goes to Windows's own media player, through PowerShell.

// Whether the plugin's folder is on a Windows computer: on a drive, or on a server.
export const isWindows = (root: string) => /^([A-Za-z]:[\\/]|\\\\)/.test(root)

// What plays a song of that folder there, and writes a dot while it does.
export function playerOf(root: string, asset: string) {
  // In a single-quoted PowerShell string each of the five single quotes it knows is doubled.
  const file = `${root}\\${asset.replace(/\//g, '\\')}`.replace(/['\u2018\u2019\u201a\u201b]/g, '$&$&')
  const script = [
    'Add-Type -AssemblyName PresentationCore',
    '$p = New-Object System.Windows.Media.MediaPlayer',
    `$p.Open([uri]'${file}')`,
    '$p.Play()',
    '$i = 0',
    'while (-not $p.NaturalDuration.HasTimeSpan -and $i -lt 50) { Start-Sleep -Milliseconds 100; $i++ }',
    'if (-not $p.NaturalDuration.HasTimeSpan) { exit 1 }',
    'while ($p.Position.TotalMilliseconds -le 0 -and $i -lt 150) { Start-Sleep -Milliseconds 20; $i++ }',
    "while ($p.Position -lt $p.NaturalDuration.TimeSpan) { Write-Output '.'; Start-Sleep -Milliseconds 200 }",
  ].join('; ')
  return ['powershell.exe', '-NoProfile', '-NonInteractive', '-Command', script]
}
