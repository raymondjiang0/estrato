from estrato.engine.scenarios import derive_scenarios
from estrato.engine.types import PercentileSet


def test_derive_scenarios_maps_percentiles():
    p = PercentileSet(p5=800, p10=900, p50=1300, p90=1700, p95=1800, mean=1310)
    s = derive_scenarios(p)
    assert s["bear"]["price"] == 900
    assert s["base"]["price"] == 1300
    assert s["bull"]["price"] == 1700
    assert s["bear"]["id"] == "bear"
    assert s["base"]["id"] == "base"
    assert s["bull"]["id"] == "bull"
    assert "P10" in s["bear"]["name"]
    assert "P50" in s["base"]["name"]
    assert "P90" in s["bull"]["name"]
