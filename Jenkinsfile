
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
                    if not exist index.html exit /b 1
                    findstr /C:"Evolving Ltd" index.html >nul
                    if errorlevel 1 exit /b 1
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

        stage('Ansible Syntax Check') {
            steps {
                echo 'Checking Ansible playbook syntax'
                bat '''
                    wsl.exe -d Ubuntu -- bash -lc "cd /mnt/c/ProgramData/Jenkins/.jenkins/workspace/Evolving-Ltd-CI-Pipeline && ansible-playbook -i inventory.ini apache.yml --syntax-check"
                '''
            }
        }

        stage('Ansible Deployment') {
            steps {
                echo 'Deploying Evolving Ltd application using Ansible'

                withCredentials([
                    string(
                        credentialsId: 'ansible-sudo-password',
                        variable: 'ANSIBLE_BECOME_PASSWORD'
                    )
                ]) {
                    bat '''
                        wsl.exe -d Ubuntu -- bash -lc "cd /mnt/c/ProgramData/Jenkins/.jenkins/workspace/Evolving-Ltd-CI-Pipeline && ansible-playbook -i inventory.ini apache.yml --become --become-password-file=<(printf '%s' \\"$ANSIBLE_BECOME_PASSWORD\\")"
                    '''
                }
            }
        }

        stage('Deployment Verification') {
            steps {
                echo 'Checking deployed Evolving Ltd webpage'

                bat '''
                    wsl.exe -d Ubuntu -- bash -lc "curl -fsS http://127.0.0.1"
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Build Confirmation') {
            steps {
                echo 'Build and deployment completed successfully'
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: All pipeline checks and deployment completed'
        }

        failure {
            echo 'FAILURE: Pipeline or deployment failed'
        }
    }
}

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
                    if not exist index.html exit /b 1
                    findstr /C:"Evolving Ltd" index.html >nul
                    if errorlevel 1 exit /b 1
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

        stage('Ansible Syntax Check') {
            steps {
                echo 'Checking Ansible playbook syntax'
                bat '''
                    wsl.exe -d Ubuntu -- bash -lc "cd /mnt/c/ProgramData/Jenkins/.jenkins/workspace/Evolving-Ltd-CI-Pipeline && ansible-playbook -i inventory.ini apache.yml --syntax-check"
                '''
            }
        }

        stage('Ansible Deployment') {
            steps {
                echo 'Deploying Evolving Ltd application using Ansible'

                withCredentials([
                    string(
                        credentialsId: 'ansible-sudo-password',
                        variable: 'ANSIBLE_BECOME_PASSWORD'
                    )
                ]) {
                    bat '''
                        wsl.exe -d Ubuntu -- bash -lc "cd /mnt/c/ProgramData/Jenkins/.jenkins/workspace/Evolving-Ltd-CI-Pipeline && ansible-playbook -i inventory.ini apache.yml --become --become-password-file=<(printf '%s' \\"$ANSIBLE_BECOME_PASSWORD\\")"
                    '''
                }
            }
        }

        stage('Deployment Verification') {
            steps {
                echo 'Checking deployed Evolving Ltd webpage'

                bat '''
                    wsl.exe -d Ubuntu -- bash -lc "curl -fsS http://127.0.0.1"
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Build Confirmation') {
            steps {
                echo 'Build and deployment completed successfully'
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: All pipeline checks and deployment completed'
        }

        failure {
            echo 'FAILURE: Pipeline or deployment failed'
        }
    }
}
