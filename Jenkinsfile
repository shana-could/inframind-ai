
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
                            "$SSH_USER@3.107.78.135" \
                            "hostname && echo AWS SSH connection successful!"
                    '''
                }
            }
        }

        stage('Pipeline Success') {
            steps {
                echo 'InfraMind AI Docker images built successfully!'
                echo 'AWS SSH connection verified!'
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
