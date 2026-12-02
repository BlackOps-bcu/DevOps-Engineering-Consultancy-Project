pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
    }

    stages {
        stage('Checkout GitHub') {
            steps {
                checkout scm
                echo "Building branch: ${env.BRANCH_NAME ?: 'unknown'}"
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

        stage('Build React Website') {
            steps {
                // Configure VITE_FIREBASE_* values in the Jenkins build environment.
                bat 'npm --prefix frontend run build'
            }
        }

        stage('Verify Build') {
            steps {
                bat 'if not exist frontend\\dist\\index.html exit /b 1'
            }
        }

        stage('Deploy to Apache (main only)') {
            when {
                allOf {
                    branch 'main'
                    not { changeRequest() }
                }
            }
            steps {
                
                bat 'wsl.exe -- ansible-playbook -i inventory.ini apache.yml'
            }
        }
    }

    post {
        success {
            echo 'Pipeline completed successfully.'
        }
        failure {
            echo 'Pipeline failed. Check Console Output for the failed stage.'
        }
    }
}
