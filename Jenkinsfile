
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

        stage('Install Dependencies') {
            steps {
                echo 'Installing HTMLHint dependencies'
                bat 'npm ci'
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

                    echo Required application content found
                '''
            }
        }

        stage('HTML Quality Check') {
            steps {
                echo 'Running HTMLHint quality checks'
                bat 'npx htmlhint index.html'
            }
        }

        stage('Docker Verification') {
            steps {
                echo 'Checking Docker access from Jenkins'

                bat '"C:/Users/Lenovo/AppData/Local/Programs/DockerDesktop/resources/bin/docker.exe" version'
            }
        }

        stage('Ansible Environment Check') {
            steps {
                echo 'Checking Ansible access through WSL'

                bat '''
                    wsl.exe -d Ubuntu -- whoami
                    if errorlevel 1 exit /b 1

                    wsl.exe -d Ubuntu -- ansible --version
                    if errorlevel 1 exit /b 1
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
            echo 'SUCCESS: All pipeline checks passed'
        }

        failure {
            echo 'FAILURE: One or more pipeline checks failed'
        }
    }
}
