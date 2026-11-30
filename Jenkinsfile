
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        timeout(time: 20, unit: 'MINUTES')
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out the Evolving Ltd project'
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                echo 'Installing project dependencies'
                bat 'npm ci'
            }
        }

        stage('Validate HTML') {
            steps {
                echo 'Checking the HTML file'
                bat '''
                    if not exist index.html (
                        echo ERROR: index.html was not found
                        exit /b 1
                    )

                    findstr /i /c:"Evolving Ltd" index.html
                    if errorlevel 1 (
                        echo ERROR: Expected Evolving Ltd content was not found
                        exit /b 1
                    )
                '''
            }
        }

        stage('HTML Quality Check') {
            steps {
                echo 'Running HTMLHint'
                bat 'npx htmlhint index.html'
            }
        }

        stage('Docker Verification') {
            steps {
                echo 'Checking Docker availability'
                bat '''
                    "C:\\Users\\Lenovo\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe" version
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Ansible Environment Check') {
            steps {
                echo 'Checking Ansible in Ubuntu WSL'
                bat '''
                    wsl.exe -d Ubuntu -- bash -lc "whoami && ansible --version"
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

        stage('Service Monitoring') {
            steps {
                echo 'Checking Apache service availability'

                bat '''
                    wsl.exe -d Ubuntu -- bash -lc "systemctl is-active --quiet apache2 && curl -fsS http://127.0.0.1 > /dev/null"

                    if errorlevel 1 (
                        echo ALERT: Apache service is unavailable!
                        exit /b 1
                    )

                    echo MONITORING: Apache service is healthy.
                '''
            }
        }

        stage('Ansible Deployment') {
            steps {
                echo 'Deploying Evolving Ltd website using Ansible'

                withCredentials([
                    string(
                        credentialsId: 'ansible-sudo-password',
                        variable: 'ANSIBLE_BECOME_PASSWORD'
                    )
                ]) {
                    bat '''
                        set "WSLENV=ANSIBLE_BECOME_PASSWORD/u"

                        wsl.exe -d Ubuntu -- bash -lc "cd /mnt/c/ProgramData/Jenkins/.jenkins/workspace/Evolving-Ltd-CI-Pipeline && ansible-playbook -i inventory.ini apache.yml --become --become-password-file=/home/lenovo/.ansible-become-pass.sh"

                        if errorlevel 1 (
                            echo ERROR: Ansible deployment failed
                            exit /b 1
                        )
                    '''
                }
            }
        }

        stage('Deployment Verification') {
            steps {
                echo 'Verifying Apache and the deployed website'

                bat '''
                    wsl.exe -d Ubuntu -- bash -lc "systemctl is-active --quiet apache2 && curl -fsS http://127.0.0.1 | grep -q 'Evolving Ltd'"

                    if errorlevel 1 (
                        echo ERROR: Deployment verification failed
                        exit /b 1
                    )

                    echo Deployment verification successful
                '''
            }
        }

        stage('Build Confirmation') {
            steps {
                echo 'All pipeline stages completed successfully'
                echo 'Evolving Ltd deployment pipeline completed.'
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: All pipeline stages passed.'
        }

        failure {
            echo 'FAILURE: A pipeline stage failed. Check the Jenkins console output.'
        }

        always {
            echo 'Pipeline execution finished.'
        }
    }
}
