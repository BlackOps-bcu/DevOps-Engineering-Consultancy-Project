pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        timeout(time: 20, unit: 'MINUTES')
        skipDefaultCheckout(true)
    }

    // Deployment is OFF unless explicitly enabled in a main-branch job.
    parameters {
        booleanParam(name: 'ENABLE_APACHE_DEPLOY', defaultValue: false,
                     description: 'Deploy only from the approved main branch')
    }

    stages {
        stage('Checkout') {
            steps {
                script {
                    def details = checkout scm
                    def branch = (env.BRANCH_NAME ?: details.GIT_BRANCH ?: env.GIT_BRANCH ?: '')
                    env.CHECKED_BRANCH = branch.replaceFirst(/^origin\//, '').replaceFirst(/^refs\/heads\//, '')
                    if (!env.CHECKED_BRANCH) {
                        error 'Cannot identify checked-out branch. Deployment is blocked.'
                    }
                    echo "Building branch: ${env.CHECKED_BRANCH}"

                    // Jenkins runs on Windows; Ansible runs in Ubuntu WSL.
                    def drive = env.WORKSPACE.substring(0, 1).toLowerCase()
                    env.WSL_WORKSPACE = "/mnt/${drive}${env.WORKSPACE.substring(2).replace('\\', '/')}"
                }
            }
        }

        stage('Install React Dependencies') {
            steps {
                bat 'npm --prefix frontend ci'
            }
        }

        stage('Run React Tests') {
            steps {
                bat 'npm --prefix frontend run test'
            }
        }

        stage('Check Firebase Config for Deployment') {
            when {
                expression { env.CHECKED_BRANCH == 'main' && params.ENABLE_APACHE_DEPLOY }
            }
            steps {
                // Vite needs public Firebase web settings at BUILD time.
                bat '''
                    if "%VITE_FIREBASE_API_KEY%"=="" exit /b 1
                    if "%VITE_FIREBASE_AUTH_DOMAIN%"=="" exit /b 1
                    if "%VITE_FIREBASE_PROJECT_ID%"=="" exit /b 1
                    if "%VITE_FIREBASE_APP_ID%"=="" exit /b 1
                '''
            }
        }

        stage('Build React Website') {
            steps {
                bat 'npm --prefix frontend run build'
            }
        }

        stage('Verify React Build') {
            steps {
                bat 'if not exist frontend\\dist\\index.html exit /b 1'
            }
        }

        stage('Docker Verification') {
            when {
                expression { env.CHECKED_BRANCH == 'main' && params.ENABLE_APACHE_DEPLOY }
            }
            steps {
                bat 'docker version'
            }
        }

        stage('Ansible Environment Check') {
            when {
                expression { env.CHECKED_BRANCH == 'main' && params.ENABLE_APACHE_DEPLOY }
            }
            steps {
                bat 'wsl.exe -d Ubuntu -- bash -lc "whoami && ansible --version"'
            }
        }

        stage('Ansible Syntax Check') {
            when {
                expression { env.CHECKED_BRANCH == 'main' && params.ENABLE_APACHE_DEPLOY }
            }
            steps {
                bat """wsl.exe -d Ubuntu -- bash -lc "cd '${env.WSL_WORKSPACE}' && ansible-playbook -i inventory.ini apache.yml --syntax-check"""
            }
        }

        stage('Service Monitoring') {
            when {
                expression { env.CHECKED_BRANCH == 'main' && params.ENABLE_APACHE_DEPLOY }
            }
            steps {
                script {
                    writeFile file: 'apache-recovery-status.txt', text: 'not-required'
                    def status = bat(returnStatus: true,
                        script: 'wsl.exe -d Ubuntu -- bash -lc "systemctl is-active --quiet apache2 && curl -fsS http://127.0.0.1/ > /dev/null"')
                    if (status != 0) {
                        writeFile file: 'apache-recovery-status.txt', text: 'recovery-required'
                        echo 'ALERT: Apache is unavailable. Ansible will attempt recovery.'
                    } else {
                        echo 'MONITORING: Apache is healthy.'
                    }
                }
            }
        }

        stage('Ansible Deployment and Recovery') {
            when {
                expression { env.CHECKED_BRANCH == 'main' && params.ENABLE_APACHE_DEPLOY }
            }
            steps {
                // Script prints the secret only when Ansible invokes it. The
                // password itself is never written into the repository.
                writeFile file: 'ansible-password-helper.sh',
                    text: '#!/bin/sh\nprintf "%s\\n" "$ANSIBLE_BECOME_PASSWORD"\n'
                withCredentials([
                    string(credentialsId: 'ansible-sudo-password',
                           variable: 'ANSIBLE_BECOME_PASSWORD')
                ]) {
                    bat """
                        set "WSLENV=ANSIBLE_BECOME_PASSWORD/u"
                        wsl.exe -d Ubuntu -- bash -lc "cd '${env.WSL_WORKSPACE}' && chmod 700 ansible-password-helper.sh && ansible-playbook -i inventory.ini apache.yml --become --become-password-file=./ansible-password-helper.sh"
                        if errorlevel 1 exit /b 1
                    """
                }
            }
        }

        stage('Deployment Verification') {
            when {
                expression { env.CHECKED_BRANCH == 'main' && params.ENABLE_APACHE_DEPLOY }
            }
            steps {
                bat '''
                    wsl.exe -d Ubuntu -- bash -lc "systemctl is-active --quiet apache2 && curl -fsS http://127.0.0.1/ | grep -qi 'Evolving Ltd'"
                    if errorlevel 1 exit /b 1
                '''
            }
        }

        stage('Recovery Result') {
            when {
                expression { env.CHECKED_BRANCH == 'main' && params.ENABLE_APACHE_DEPLOY }
            }
            steps {
                script {
                    def status = readFile(file: 'apache-recovery-status.txt').trim()
                    if (status == 'recovery-required') {
                        echo 'Recovery was required; deployment and availability verification succeeded.'
                    } else {
                        echo 'Apache was healthy before deployment.'
                    }
                }
            }
        }

        stage('Build Confirmation') {
            steps {
                echo "Build completed for ${env.CHECKED_BRANCH}."
                echo 'Tests and React build passed.'
            }
        }
    }

    post {
        success { echo 'SUCCESS: Configured pipeline stages completed.' }
        failure { echo 'FAILURE: Check Jenkins console output.' }
        always { echo 'Pipeline execution finished.' }
    }
}
