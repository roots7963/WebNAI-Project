import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression, LogisticRegression

# 데이터프레임의 열 정보와 데이터 타입을 반환하는 함수
def column_info(file):
    data = pd.read_csv(file)

    columns = data.columns.tolist()
    column_types = data.dtypes.apply(lambda x: x.name).to_dict()

    result = {
        "message": "Column information extracted successfully.",
        "columns": columns,
        "column_types": column_types,
    }

    return result

# 분석 방법에 따라 데이터를 분석하는 함수
def analyze(file, method, features=None, target=None):
    if method == "linearRegression":
        data = pd.read_csv(file)
        print(data.columns.tolist())
        print("target:", repr(target))
        coef, intercept, r2 = linear_regression(data, features, target)

        result = {
            "message": "선형 회귀 분석 완료",
            "method": "linearRegression",
            "results": {
                "coefficients": coef.tolist(),
                "intercept": float(intercept),
                "r2_score": float(r2),
                # "predicted": predicted.tolist()
            },
            "visualization": {},
        }

        # 독립변수가 1개일 때만 시각화 데이터를 생성
        if len(features) == 1:
            result["visualization"] = {
                "type": "scatter",
                "data": {
                    "points": [
                        {"x": float(data[features[0]].iloc[i]), "y": float(data[target].iloc[i])}
                        for i in range(len(data))
                    ],
                    "regressionLine": [
                        {"x": float(data[features[0]].min()), "y": float(intercept + coef[0] * data[features[0]].min())},
                        {"x": float(data[features[0]].max()), "y": float(intercept + coef[0] * data[features[0]].max())}
                    ]
                },
            }
    elif method == "logisticRegression":
        # Perform analysis using logistic regression
        result = {"message": "로지스틱 회귀 분석 완료"}
    else:
        result = {"error": "Invalid analysis method."}
    
    return result

# 선형 회귀 분석
def linear_regression(data, features, target):
    X = data[features].values
    y = data[target].values
    model = LinearRegression()
    model.fit(X, y)
    coef = model.coef_
    intercept = model.intercept_
    r2 = model.score(X, y)
    # predicted = model.predict(X)

    return coef, intercept, r2
