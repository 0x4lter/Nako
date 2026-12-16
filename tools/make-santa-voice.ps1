# Optional asset-build step on Windows. No service, API key or runtime TTS.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$root = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$dir = Join-Path $root 'assets\audio'
New-Item -ItemType Directory -Path $dir -Force | Out-Null
$out = Join-Path $dir 'santa-ho-ho-ho.wav'
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
    $synth.SelectVoice('Microsoft David Desktop')
    $format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(22050, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
    $synth.SetOutputToWaveFile($out, $format)
    $synth.SpeakSsml('<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US"><prosody pitch="-18%" rate="-12%" volume="100">Ho<break time="200ms"/>ho<break time="230ms"/><prosody rate="-8%">ho</prosody></prosody></speak>')
} finally { $synth.Dispose() }
Write-Output "Santa voice: $out"
