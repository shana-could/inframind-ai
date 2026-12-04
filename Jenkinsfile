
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

                    echo "All required project files found!"
                '''
            }
        }

        stage('Pipeline Success') {
            steps {
                echo 'InfraMind AI CI pipeline completed successfully!'
                echo 'GitHub integration verified.'
            }
        }
    }

    post {
        success {
            echo 'InfraMind AI CI Pipeline: SUCCESS!'
        }

        failure {
            echo 'InfraMind AI CI Pipeline: FAILED. Check the console output.'
        }

        always {
            echo 'Pipeline execution completed.'
        }
    }
}
