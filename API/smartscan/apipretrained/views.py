


import os
import json
import requests
from rest_framework.decorators import api_view
from rest_framework.response import Response

API_KEY = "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"
DEEPSEEK_URL = "https://openrouter.ai/api/v1/chat/completions"

headers = {
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "application/json"
}

id2label = {
    0: "access_control",
    1: "arithmetic",
    2: "bad_randomness",
    3: "denial_of_service",
    4: "front_running",
    5: "reentrancy",
    6: "short_addresses",
    7: "time_manipulation",
    8: "unchecked_low_level_calls",
}

Dir_path_file = os.path.dirname(os.path.abspath(__file__)) 
path = os.path.join(Dir_path_file,"BugsDes.json")
 
with open(path,'r') as file:
    data = json.load(file)

Bugs= data["vulnerabilities"]




def classify_code(code):
    prompt = f"""
    Classify the Rust smart contract code into ONE label:
    access_control, arithmetic, bad_randomness, denial_of_service,
    front_running, reentrancy, short_addresses, time_manipulation,
    unchecked_low_level_calls, or safe.label need to be 0 to 9 you need to convert class to numerical  and Return ONLY the label

    Return ONLY the numerical label

    Code:
    {code}
    """

    payload = {
        "model": "deepseek/deepseek-chat",
        "messages": [
            {"role": "system", "content": "You are a Solidity security classifier."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0
    }

    r = requests.post(DEEPSEEK_URL, headers=headers, json=payload, timeout=30)
    r.raise_for_status()
    return r.json()["choices"][0]["message"]["content"]


@api_view(["POST"])
def apicodebert(request):
    code = request.data.get("path", "")
    print(classify_code(code))
    label = int(classify_code(code))

    #return Response({"label": label})

    #return Response({label})


     
    return Response({"name":id2label[label],"code":code,"severity": Bugs[label]["severity"] ,"description": Bugs[label]["description"], "recommendation":Bugs[label]["recommendation"]})
