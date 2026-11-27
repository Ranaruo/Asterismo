@echo off
chcp 65001 >nul
title Converter pasta para Sala Estelar
set "SALA_IN=%~1"
set "SALA_BAT=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s=[IO.File]::ReadAllText($env:SALA_BAT,[Text.Encoding]::UTF8); Invoke-Expression $s.Substring($s.IndexOf('#'+'PS#')+4)"
echo.
pause
exit /b
#PS#
$ErrorActionPreference='Continue'
$inp=$env:SALA_IN
Write-Host ''
Write-Host ' CONVERTER PASTA PARA SALA ESTELAR' -ForegroundColor Cyan
Write-Host ' Deixa todos os videos em H.264 de 8 bits (funciona no Chrome e no celular).'
Write-Host ''
if(-not $inp -or -not (Test-Path -LiteralPath $inp)){Write-Host ' Arraste a PASTA com os videos em cima deste arquivo .bat.';return}
if(-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)){
  Write-Host ' Instalando o ffmpeg (so na primeira vez)...'
  winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements
  Write-Host ''
  Write-Host ' Pronto. FECHE esta janela e arraste a pasta de novo.' -ForegroundColor Yellow
  return
}
$item=Get-Item -LiteralPath $inp
if($item.PSIsContainer){$dir=$item.FullName;$files=Get-ChildItem -LiteralPath $dir -File | Where-Object {$_.Extension -match '^\.(mkv|mp4|m4v|webm|mov|avi)$'}}
else{$dir=$item.DirectoryName;$files=@($item)}
$ffexe=(Get-Command ffmpeg).Source
$files=$files | Sort-Object { [regex]::Replace($_.Name,'\d+',{param($m) $m.Value.PadLeft(10,'0')}) }
if(-not $files){Write-Host ' Nao achei videos nessa pasta.';return}
$out=Join-Path $dir '_sala'
New-Item -ItemType Directory -Force -Path $out | Out-Null
# escolhe o melhor codificador (placa de video, se funcionar)
$enc=@('-c:v','libx264','-preset','veryfast','-crf','21');$encName='processador (libx264)'
$tests=@(
 @('NVIDIA','h264_nvenc',@('-c:v','h264_nvenc','-preset','p5','-rc','vbr','-cq','22','-b:v','0')),
 @('Intel','h264_qsv',@('-c:v','h264_qsv','-global_quality','22')),
 @('AMD','h264_amf',@('-c:v','h264_amf','-quality','balanced','-rc','cqp','-qp_i','22','-qp_p','22'))
)
foreach($t in $tests){
  & ffmpeg -v error -f lavfi -i color=black:s=256x256:d=0.2 -vf format=yuv420p -c:v $t[1] -f null - 2>$null
  if($LASTEXITCODE -eq 0){$enc=$t[2];$encName='placa de video '+$t[0];break}
}
Write-Host (' Codificador: '+$encName)
Write-Host (' Videos: '+$files.Count+'   Saida: '+$out)
Write-Host ''
$i=0;$bad=@()
foreach($f in $files){
  $i++
  $dest=Join-Path $out ($f.BaseName+'.mkv')
  if((Test-Path -LiteralPath $dest) -and ((Get-Item -LiteralPath $dest).Length -gt 0)){Write-Host (" [$i/"+$files.Count+'] ja pronto: '+$f.Name);continue}
  $v=(& ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,pix_fmt -of csv=p=0 $f.FullName) -join ''
  $ac=@(& ffprobe -v error -select_streams a -show_entries stream=codec_name -of csv=p=0 $f.FullName)
  $vOk=($v -match '^h264,yuv420p,?$')
  $aOk=($ac.Count -gt 0) -and -not ($ac | Where-Object {$_ -notmatch '^(aac|opus|flac)'})
  $L=New-Object System.Collections.ArrayList
  [void]$L.AddRange(@('-hide_banner','-loglevel','error','-stats','-y','-i',('"'+$f.FullName+'"'),'-map','0:v:0','-map','0:a?'))
  if($f.Extension -ieq '.mkv'){[void]$L.AddRange(@('-map','0:s?'))}
  if($vOk){[void]$L.AddRange(@('-c:v','copy'))}else{[void]$L.AddRange(@('-vf','format=yuv420p'));[void]$L.AddRange([string[]]$enc)}
  if($aOk){[void]$L.AddRange(@('-c:a','copy'))}else{[void]$L.AddRange(@('-c:a','aac','-b:a','192k'))}
  if($f.Extension -ieq '.mkv'){[void]$L.AddRange(@('-c:s','copy'))}else{[void]$L.AddRange(@('-sn'))}
  $tmp=Join-Path $out ($f.BaseName+'.part.mkv')
  [void]$L.AddRange(@('-max_muxing_queue_size','2048','-f','matroska',('"'+$tmp+'"')))
  $what=if($vOk -and $aOk){'copiando'}elseif($vOk){'ajustando o audio'}else{'convertendo'}
  Write-Host (" [$i/"+$files.Count+'] '+$what+': '+$f.Name) -ForegroundColor Green
  $cmdline=($L -join ' ')
  Write-Host ('   ffmpeg '+$cmdline) -ForegroundColor DarkGray
  $pr=Start-Process -FilePath $ffexe -ArgumentList $cmdline -NoNewWindow -Wait -PassThru
  $ok=($pr.ExitCode -eq 0)
  if($ok -and (Test-Path -LiteralPath $tmp)){Move-Item -LiteralPath $tmp -Destination $dest -Force}
  else{Remove-Item -LiteralPath $tmp -ErrorAction SilentlyContinue;$bad+=$f.Name;Write-Host '   deu erro neste arquivo' -ForegroundColor Red}
}
Write-Host ''
if($bad.Count){Write-Host (' Com erro: '+($bad -join ', ')) -ForegroundColor Red}
Write-Host ' PRONTO! No site, clique em "Pasta de episodios" e escolha a pasta (ou a _sala).' -ForegroundColor Cyan
