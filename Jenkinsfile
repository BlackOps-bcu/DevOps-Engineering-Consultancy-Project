
pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
    }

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

                bat '''
                    if not exist index.html (
                        echo ERROR: index.html not found
                        exit /b 1
                    )

                    findstr /C:"Evolving Ltd" index.html >nul

                    if errorlevel 1 (
                        echo ERROR: Evolving Ltd text not found
                        exit /b 1
                    )

                    echo HTML validation completed successfully
                '''
            }
        }

        stage('Build Confirmation') {
            steps {
                echo 'Build completed successfully'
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
