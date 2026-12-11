
pipeline {
    agent any

    options {
        timestamps()
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'InfraMind AI source code is ready.'
            }
        }

        stage('Verify Project Files') {
            steps {
                sh '''
                    echo "Checking InfraMind AI project structure..."

                    test -f package.json
                    test -f backend/main.py
                    test -f Jenkinsfile
                    test -f Dockerfile
                    test -f backend/Dockerfile
                    test -f nginx.conf

                    echo "All required files found!"
                '''
            }
        }

        stage('Build Frontend Docker Image') {
            steps {
                sh '''
                    docker build -t inframind-frontend:latest .
                '''
            }
        }

        stage('Build Backend Docker Image') {
            steps {
                dir('backend') {
                    sh '''
                        docker build -t inframind-backend:latest .
                    '''
                }
            }
        }

        stage('Test AWS SSH Connection') {
            steps {
                withCredentials([
                    sshUserPrivateKey(
                        credentialsId: 'aws-ec2-ssh',
                        keyFileVariable: 'SSH_KEY',
                        usernameVariable: 'SSH_USER'
                    )
                ]) {
                    sh '''
                        ssh -o StrictHostKeyChecking=accept-new \
                            -i "$SSH_KEY" \
                            ubuntu@32.236.200.32 \
                            "hostname && echo AWS SSH connection successful!"
                    '''
                }
            }
        }

        stage('Transfer Docker Images to AWS') {
            steps {
                withCredentials([
                    sshUserPrivateKey(
                        credentialsId: 'aws-ec2-ssh',
                        keyFileVariable: 'SSH_KEY',
                        usernameVariable: 'SSH_USER'
                    )
                ]) {
                    sh '''
                        set -e
                        trap 'rm -f inframind-images.tar' EXIT

                        echo "Creating Docker image archive..."

                        docker save \
                            inframind-frontend:latest \
                            inframind-backend:latest \
                            -o inframind-images.tar

                        echo "Transferring Docker images to AWS EC2..."

                        scp -o StrictHostKeyChecking=accept-new \
                            -i "$SSH_KEY" \
                            inframind-images.tar \
                            ubuntu@32.236.200.32:/home/ubuntu/

                        echo "Docker images transferred successfully!"
                    '''
                }
            }
        }

        stage('Pipeline Success') {
            steps {
                echo 'InfraMind AI Docker images built successfully!'
                echo 'AWS SSH connection verified!'
                echo 'Docker images transferred to AWS EC2!'
            }
        }
    }

    post {
        success {
            echo 'InfraMind AI CI/CD Pipeline: SUCCESS!'
        }

        failure {
            echo 'Pipeline failed. Check the console output.'
        }

        always {
            echo 'Pipeline execution completed.'
        }
    }
}


