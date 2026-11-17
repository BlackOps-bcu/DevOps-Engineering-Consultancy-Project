
pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                echo 'Retrieving source code'
                checkout scm
            }
        }

        stage('Validate HTML') {
            steps {
                echo 'Checking Evolving Ltd application'

                sh '''
                    test -f index.html
                    grep -q "Evolving Ltd" index.html
                '''
            }
        }

        stage('Build Confirmation') {
            steps {
                echo 'HTML validation completed successfully'
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: Pipeline completed'
        }

        failure {
            echo 'FAILURE: Pipeline failed'
        }
    }
}
