resource "aws_security_group" "inframind_test_sg" {
  name        = "InfraMind-Terraform-Test-SG"
  description = "SSH access for InfraMind Terraform test"
  vpc_id      = "vpc-08875a8003054b333"

  ingress {
    description = "SSH from my current public IP"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["103.70.197.109/32"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name    = "InfraMind-Terraform-Test-SG"
    Project = "InfraMind AI"
  }
}

resource "aws_instance" "inframind_test" {
  ami                         = "ami-04172296225b23fe4"
  instance_type               = "t3.micro"
  key_name                    = "InfraMind-AI-Key"
  subnet_id                   = "subnet-0581fecfbfbf6b6c0"
  vpc_security_group_ids      = [aws_security_group.inframind_test_sg.id]
  associate_public_ip_address = true

  tags = {
    Name        = "InfraMind-Terraform-Test"
    Environment = "Development"
    Project     = "InfraMind AI"
  }
}
