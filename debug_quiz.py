#!/usr/bin/env python3
"""
Debug script to investigate quiz answer submission issues
"""

import requests
import json

# Get backend URL
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    except FileNotFoundError:
        pass
    return "http://localhost:8001"

BASE_URL = get_backend_url() + "/api"
print(f"Debugging Nepal PSC Quiz API at: {BASE_URL}")

def debug_quiz_flow():
    session = requests.Session()
    
    # Start a quiz session
    print("1. Starting quiz session...")
    session_data = {"player_name": "Debug Test"}
    response = session.post(f"{BASE_URL}/quiz/start", json=session_data)
    
    if response.status_code != 200:
        print(f"Failed to start session: {response.status_code}")
        print(response.text)
        return
        
    data = response.json()
    session_id = data.get("session_id")
    questions = data.get("questions", [])
    
    print(f"Session started: {session_id}")
    print(f"Questions received: {len(questions)}")
    
    if questions:
        print(f"First question structure: {json.dumps(questions[0], indent=2)}")
    
    # Try to submit an answer
    print("\n2. Submitting answer...")
    answer_data = {
        "session_id": session_id,
        "question_index": 0,
        "selected_answer": 0,
        "time_used": 30
    }
    
    response = session.post(f"{BASE_URL}/quiz/answer", json=answer_data)
    print(f"Answer submission status: {response.status_code}")
    print(f"Response: {response.text}")
    
    # Try to get session details
    print("\n3. Getting session details...")
    response = session.get(f"{BASE_URL}/quiz/session/{session_id}")
    print(f"Session details status: {response.status_code}")
    print(f"Response: {response.text}")

if __name__ == "__main__":
    debug_quiz_flow()