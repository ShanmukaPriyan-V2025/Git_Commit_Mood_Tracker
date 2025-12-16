import sys
import json


try:
    from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
except ImportError:
    print(json.dumps({"error": "Install vaderSentiment: pip install vaderSentiment"}))
    sys.exit(1)


analyzer = SentimentIntensityAnalyzer()


commits = sys.stdin.read().strip().split("\n")
results = []


for msg in commits:
    score = analyzer.polarity_scores(msg)['compound']


    if score >= 0.05:
        mood = 'Positive'
    elif score <= -0.05:
        mood = 'Negative'
    else:
        mood = 'Neutral'


    results.append({
        'message': msg,
        'mood': mood,
        'confidence': abs(score)
    })


print(json.dumps(results))