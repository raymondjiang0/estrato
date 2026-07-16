import pytest

from estrato.engine.allocation import irr, npv


def test_npv_at_zero_capex():
    # Annuity of $10M/yr for 8yr at 5% discount, no capex
    result = npv(annual_musd=10.0, disc_pct=5.0, horizon_yrs=8, capex_musd=0.0)
    # Annuity factor at 5%/8yr = 6.4632
    assert result == pytest.approx(64.632, abs=0.01)


def test_npv_with_capex():
    result = npv(annual_musd=18.3, disc_pct=5.0, horizon_yrs=8, capex_musd=35.0)
    assert result == pytest.approx(18.3 * 6.4632 - 35.0, abs=0.01)


def test_irr_capex_zero_returns_none():
    assert irr(annual_musd=10.0, horizon_yrs=8, capex_musd=0.0) is None


def test_irr_negative_annual_returns_none():
    assert irr(annual_musd=-5.0, horizon_yrs=8, capex_musd=35.0) is None


def test_irr_converges_reasonable_case():
    # $18.3M/yr for 8yr against $35M → IRR ≈ 51%
    result = irr(annual_musd=18.3, horizon_yrs=8, capex_musd=35.0)
    assert result is not None
    assert 45 < result < 55


def test_irr_returns_none_when_capex_never_recovered():
    # $0.1M/yr can't recover $100M in 8 yr at any rate
    result = irr(annual_musd=0.1, horizon_yrs=8, capex_musd=100.0)
    assert result is None
