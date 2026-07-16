from estrato.engine.types import Driver, Zone, Params


def test_driver_holds_fields():
    d = Driver(id="china", s=0.30, atHi=30.0, atLo=-15.0, sigma=8.0)
    assert d.id == "china"
    assert d.s == 0.30
    assert d.atHi == 30.0
    assert d.atLo == -15.0
    assert d.sigma == 8.0


def test_zone_holds_fields():
    z = Zone(id="oxide", name="Oxide", aisc=480.0, capex=0.0, rate_tpm=1000.0, plant_cap_tpm=1000.0)
    assert z.id == "oxide"
    assert z.aisc == 480.0


def test_params_defaults():
    p = Params()
    assert p.hurdle == 15.0
    assert p.disc == 5.0
    assert p.horizon == 8
    assert p.royalty == 2.5
