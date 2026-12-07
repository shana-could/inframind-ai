
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import boto3

app = FastAPI(
    title="InfraMind AI",
    description="AI-Assisted Cloud Infrastructure Provisioning Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Welcome to InfraMind AI!",
        "status": "Backend is running successfully"
    }

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "project": "InfraMind AI"
    }

@app.get("/aws/ec2")
def get_ec2_instances():
    try:
        ec2 = boto3.client("ec2", region_name="ap-southeast-2")
        response = ec2.describe_instances()

        instances = []

        for reservation in response["Reservations"]:
            for instance in reservation["Instances"]:
                instances.append({
                    "instance_id": instance["InstanceId"],
                    "state": instance["State"]["Name"],
                    "instance_type": instance["InstanceType"],
                    "public_ip": instance.get("PublicIpAddress", "Not available")
                })

        return {
            "status": "success",
            "total_instances": len(instances),
            "instances": instances
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }

@app.get("/aws/s3")
def get_s3_buckets():
    try:
        s3 = boto3.client("s3")
        response = s3.list_buckets()

        buckets = []

        for bucket in response["Buckets"]:
            buckets.append({
                "bucket_name": bucket["Name"],
                "creation_date": bucket["CreationDate"].isoformat()
            })

        return {
            "status": "success",
            "total_buckets": len(buckets),
            "buckets": buckets
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }



from pydantic import BaseModel
from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

class ChatRequest(BaseModel):
    message: str

@app.post("/ai/chat")
def ai_chat(request: ChatRequest):
    try:
        client = Groq(api_key=os.getenv("GROQ_API_KEY"))

        response = client.chat.completions.create(
            model="openai/gpt-oss-20b",
            messages=[
                {
                    "role": "system",
                    "content": "You are InfraMind AI, an expert cloud and DevOps assistant. Help users with AWS, Terraform, Docker, Kubernetes, Linux, and DevOps."
                },
                {
                    "role": "user",
                    "content": request.message
                }
            ]
        )

        return {
            "status": "success",
            "reply": response.choices[0].message.content
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }
@app.get("/aws/rds")
def get_rds_instances():
    try:
        rds = boto3.client("rds", region_name="ap-southeast-2")
        response = rds.describe_db_instances()

        databases = []

        for db in response["DBInstances"]:
            databases.append({
                "db_identifier": db["DBInstanceIdentifier"],
                "status": db["DBInstanceStatus"],
                "engine": db["Engine"],
                "instance_class": db["DBInstanceClass"],
                "endpoint": db.get("Endpoint", {}).get("Address", "Not available")
            })

        return {
            "status": "success",
            "total_databases": len(databases),
            "databases": databases
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }
@app.get("/aws/vpc")
def get_vpcs():
    try:
        ec2 = boto3.client("ec2", region_name="ap-southeast-2")
        response = ec2.describe_vpcs()

        vpcs = []

        for vpc in response["Vpcs"]:
            vpcs.append({
                "vpc_id": vpc["VpcId"],
                "cidr_block": vpc["CidrBlock"],
                "state": vpc["State"],
                "is_default": vpc["IsDefault"]
            })

        return {
            "status": "success",
            "total_vpcs": len(vpcs),
            "vpcs": vpcs
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }
