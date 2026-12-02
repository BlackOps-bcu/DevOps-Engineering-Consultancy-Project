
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

        stage('Security Audit') {
            steps {
                echo 'Checking project dependencies for security vulnerabilities'
                bat 'npm audit --audit-level=high'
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

                script {
                    writeFile(
                        file: 'apache-recovery-status.txt',
                        text: 'not-required'
                    )

                    def monitorStatus = bat(
                        returnStatus: true,
                        script: '''
                            wsl.exe -d Ubuntu -- bash -lc "systemctl is-active --quiet apache2 && curl -fsS http://127.0.0.1 > /dev/null"
                        '''
                    )

                    if (monitorStatus != 0) {
                        writeFile(
                            file: 'apache-recovery-status.txt',
                            text: 'recovery-required'
                        )

                        echo 'ALERT: Apache service is unavailable!'
                        echo 'Recovery will be attempted using Ansible.'
                    } else {
                        echo 'MONITORING: Apache service is healthy.'
                    }
                }
            }
        }

        stage('Ansible Deployment and Recovery') {
            steps {
                echo 'Deploying website and recovering Apache using Ansible'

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
                            echo ERROR: Ansible deployment or recovery failed
                            exit /b 1
                        )
                    '''
                }
            }
        }

        stage('Deployment Verification') {
            steps {
                echo 'Verifying Apache service and website availability'

                bat '''
                    wsl.exe -d Ubuntu -- bash -lc "systemctl is-active --quiet apache2 && curl -fsS http://127.0.0.1 | grep -q 'Evolving Ltd'"

                    if errorlevel 1 (
                        echo ERROR: Website recovery or deployment verification failed
                        exit /b 1
                    )

                    echo SUCCESS: Apache is running and the website is responding.
                '''
            }
        }

        stage('Recovery Result') {
            steps {
                script {
                    def recoveryStatus = readFile(
                        file: 'apache-recovery-status.txt'
                    ).trim()

                    if (recoveryStatus == 'recovery-required') {
                        echo 'RECOVERY SUCCESSFUL: Jenkins detected an Apache outage and Ansible restored the service.'
                    } else {
                        echo 'SERVICE HEALTHY: No Apache recovery was required.'
                    }
                }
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
            echo 'SUCCESS: Pipeline completed and website availability was verified.'
        }

        failure {
            echo 'FAILURE: A pipeline stage failed. Check the Jenkins console output.'
        }

        always {
            echo 'Pipeline execution finished.'
        }
    }
}
