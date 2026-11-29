
pipeline {
    agent any

    options {
        skipDefaultCheckout(true)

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

                bat '''
                    "C:/Users/Lenovo/AppData/Local/Programs/DockerDesktop/resources/bin/docker.exe" version

                    if errorlevel 1 exit /b 1
                '''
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

                    if errorlevel 1 exit /b 1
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
                        set "WSLENV=ANSIBLE_BECOME_PASSWORD/u"

                        wsl.exe -d Ubuntu -- bash -lc "printf '%s\\n' '#!/bin/sh' 'printf \"%%s\\n\" \"$ANSIBLE_BECOME_PASSWORD\"' > /tmp/ansible-pass.sh && chmod 700 /tmp/ansible-pass.sh && cd /mnt/c/ProgramData/Jenkins/.jenkins/workspace/Evolving-Ltd-CI-Pipeline && ansible-playbook -i inventory.ini apache.yml --become --become-password-file=/tmp/ansible-pass.sh; RESULT=$?; rm -f /tmp/ansible-pass.sh; exit $RESULT"

                        if errorlevel 1 exit /b 1
                    '''
                }
            }
        }

        stage('Deployment Verification') {
            steps {
                echo 'Verifying Apache web server'

                bat '''
                    wsl.exe -d Ubuntu -- bash -lc "systemctl is-active apache2 && curl -fsS http://127.0.0.1"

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

        stage('Ansible Syntax Check') {
            steps {
                echo 'Checking Ansible playbook syntax'

                bat '''
                    wsl.exe -d Ubuntu -- bash -lc "cd /mnt/c/ProgramData/Jenkins/.jenkins/workspace/Evolving-Ltd-CI-Pipeline && ansible-playbook -i inventory.ini apache.yml --syntax-check"

                    if errorlevel 1 exit /b 1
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
                    script {
                        try {
                            bat '''
                                set "ANSIBLE_PASS_FILE=%WORKSPACE%\\ansible_become_pass.tmp"

                                powershell.exe -NoProfile -NonInteractive -Command "[System.IO.File]::WriteAllText($env:ANSIBLE_PASS_FILE, $env:ANSIBLE_BECOME_PASSWORD)"

                                if errorlevel 1 exit /b 1

                                wsl.exe -d Ubuntu -- bash -lc "cd /mnt/c/ProgramData/Jenkins/.jenkins/workspace/Evolving-Ltd-CI-Pipeline && ansible-playbook -i inventory.ini apache.yml --become --become-password-file=/mnt/c/ProgramData/Jenkins/.jenkins/workspace/Evolving-Ltd-CI-Pipeline/ansible_become_pass.tmp"

                                if errorlevel 1 exit /b 1
                            '''
                        } finally {
                            bat '''
                                if exist "%WORKSPACE%\\ansible_become_pass.tmp" del /f /q "%WORKSPACE%\\ansible_become_pass.tmp"
                            '''
                        }
                    }
                }
            }
        }

        stage('Deployment Verification') {
            steps {
                echo 'Checking deployed Evolving Ltd webpage'

                bat '''
                    wsl.exe -d Ubuntu -- bash -lc "curl -fsS http://127.0.0.1"

                    if errorlevel 1 exit /b 1

                    echo Webpage verification successful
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

        always {
            echo 'Pipeline execution finished'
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
