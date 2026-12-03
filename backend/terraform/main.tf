terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = "ap-southeast-2"
}

data "aws_caller_identity" "current" {}

output "aws_account_id" {
  value = data.aws_caller_identity.current.account_id
}

output "aws_user_arn" {
  value = data.aws_caller_identity.current.arn
}
data "aws_instances" "running" {
  instance_state_names = ["running"]
}

output "running_ec2_instance_ids" {
  value = data.aws_instances.running.ids
}

output "running_ec2_instance_count" {
  value = length(data.aws_instances.running.ids)
}
