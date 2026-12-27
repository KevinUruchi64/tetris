param([string]$Ciudad = "La Paz, Bolivia")

# Archivo solo ASCII: PowerShell 5.1 lee mal UTF-8 sin BOM.
$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

# Por defecto La Paz, Bolivia. Con -Ciudad "" wttr.in ubica por la IP publica.
$url = "https://wttr.in/$([uri]::EscapeDataString($Ciudad))?format=j1&lang=es"

try {
    $resp = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 20
    $json = [System.Text.Encoding]::UTF8.GetString($resp.RawContentStream.ToArray()) | ConvertFrom-Json
    if ($json.data) { $json = $json.data }
    $now = $json.current_condition[0]
    $area = $json.nearest_area[0]

    "Ubicacion: $($area.areaName[0].value), $($area.region[0].value), $($area.country[0].value)"
    "Ahora: $($now.lang_es[0].value), $($now.temp_C) C (sensacion $($now.FeelsLikeC) C)"
    "Humedad: $($now.humidity)% | Viento: $($now.windspeedKmph) km/h $($now.winddir16Point) | UV: $($now.uvIndex)"
    "Pronostico:"
    foreach ($d in $json.weather) {
        $lluvia = ($d.hourly | ForEach-Object { [int]$_.chanceofrain } | Measure-Object -Maximum).Maximum
        "  $($d.date): min $($d.mintempC) C, max $($d.maxtempC) C, prob. lluvia $lluvia%"
    }
} catch {
    Write-Error "No se pudo obtener el clima: $($_.Exception.Message)"
    exit 1
}
