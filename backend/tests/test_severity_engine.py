from app.services.severity_engine import UnifiedSeverityEngine


def test_behavioral_zero_score_is_optimal():
    result = UnifiedSeverityEngine.calculate_behavioral_score(0)
    assert result["score"] == 0
    assert result["normalized_wellness"] == 100
    assert result["severity"] == "MINIMAL"


def test_composite_no_modalities_returns_not_assessed():
    result = UnifiedSeverityEngine.compute_composite_wellness()
    assert result["wellness_index"] == 0
    assert result["risk_key"] == "NONE"
    assert result["modality_breakdown"]["behavioral"]["score"] is None


def test_composite_reweights_only_assessed_modalities():
    behavioral = UnifiedSeverityEngine.calculate_behavioral_score(0)  # 100 wellness
    result = UnifiedSeverityEngine.compute_composite_wellness(behavioral=behavioral)
    assert result["wellness_index"] == 100
    assert result["risk_key"] == "MINIMAL"
    assert result["modality_breakdown"]["facial"]["score"] is None


def test_composite_includes_chat_sentiment_when_present():
    behavioral = UnifiedSeverityEngine.calculate_behavioral_score(0)  # 100, weight 0.35
    result = UnifiedSeverityEngine.compute_composite_wellness(
        behavioral=behavioral,
        chat_sentiment=0.1,  # 10, weight 0.15
    )
    # (100 * 0.35 + 10 * 0.15) / 0.50 = 73
    assert result["wellness_index"] == 73
    assert result["modality_breakdown"]["chat"]["score"] == 10
    assert result["xai_breakdown"]["chat_impact"] == 100.0
