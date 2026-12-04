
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
                    echo "Checking project structure..."

                    test -f package.json
                    test -f backend/main.py
                    test -f Dockerfile
                    test -f Jenkinsfile

                    echo "All required project files found!"
                '''
            }
        }

        stage('Pipeline Success') {
            steps {
                echo 'InfraMind AI CI pipeline completed successfully!'
            }
        }
    }
}
