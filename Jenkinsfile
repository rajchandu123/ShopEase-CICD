
pipeline {
    agent any

    environment {
        DOCKER_IMAGE = 'chandankum123/shopease'
        EC2_HOST = '43.204.141.217'
    }

    stages {

        stage('Check Jenkins Environment') {
            steps {
                echo 'Checking Jenkins tool access...'

                bat 'whoami'
                bat 'node -v'
                bat 'npm -v'
                bat 'git --version'
                bat 'docker --version'
            }
        }

        stage('Install Dependencies') {
            steps {
                echo 'Installing project dependencies...'

                bat 'npm ci'
            }
        }

        stage('Run Automated Tests') {
            steps {
                echo 'Running automated tests...'

                bat 'npm test'
            }
        }

        stage('Login to Docker Hub') {
            steps {
                echo 'Logging in to Docker Hub...'

                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-creds',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    bat 'echo %DOCKER_PASS%| docker login -u %DOCKER_USER% --password-stdin'
                }
            }
        }

        stage('Build Docker Image') {
            steps {
                echo 'Building ShopEase Docker image...'

                bat 'docker build -t %DOCKER_IMAGE%:%BUILD_NUMBER% -t %DOCKER_IMAGE%:latest .'
            }
        }

        stage('Push to Docker Hub') {
            steps {
                echo 'Pushing Docker images to Docker Hub...'

                bat 'docker push %DOCKER_IMAGE%:%BUILD_NUMBER%'
                bat 'docker push %DOCKER_IMAGE%:latest'
            }
        }

        stage('Test AWS EC2 SSH Connection') {
            steps {
                echo 'Testing SSH connection to AWS EC2...'

                withCredentials([sshUserPrivateKey(
                    credentialsId: 'shopease-ec2-ssh',
                    keyFileVariable: 'SSH_KEY',
                    usernameVariable: 'SSH_USER'
                )]) {
                    bat '''
                        icacls "%SSH_KEY%" /inheritance:r
                        icacls "%SSH_KEY%" /grant:r "SYSTEM:F"

                        echo Checking Jenkins public IP...
                        powershell -NoProfile -Command "Write-Host 'Jenkins public IP:'; Invoke-RestMethod https://api.ipify.org"

                        echo Checking Jenkins connection to EC2 port 22...
                        powershell -NoProfile -Command "Test-NetConnection 43.204.141.217 -Port 22"

                        echo Attempting SSH connection...
                        ssh -i "%SSH_KEY%" -o StrictHostKeyChecking=accept-new -o BatchMode=yes %SSH_USER%@%EC2_HOST% "echo SSH_CONNECTION_SUCCESS"
                    '''
                }

                echo 'AWS EC2 SSH connection verified!'
            }
        }
    }

    post {
        success {
            echo '======================================'
            echo 'ShopEase CI/CD Pipeline SUCCESSFUL!'
            echo 'AWS EC2 SSH connection verified.'
            echo '======================================'
        }

        failure {
            echo '======================================'
            echo 'ShopEase CI/CD Pipeline FAILED!'
            echo 'Please check the Console Output.'
            echo '======================================'
        }
    }
}
