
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
        stage('Check Docker Hub Connection') {
            steps {
                echo 'Testing Docker Hub connectivity...'
                bat 'docker pull hello-world'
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

        stage('Deploy to AWS EC2') {
            steps {
                echo 'Deploying latest ShopEase image to AWS EC2...'

                withCredentials([sshUserPrivateKey(
                    credentialsId: 'shopease-ec2-ssh',
                    keyFileVariable: 'SSH_KEY',
                    usernameVariable: 'SSH_USER'
                )]) {
                    bat '''
                        icacls "%SSH_KEY%" /inheritance:r
                        icacls "%SSH_KEY%" /grant:r "SYSTEM:F"

                        echo Connecting to AWS EC2...

                        ssh -i "%SSH_KEY%" -o StrictHostKeyChecking=accept-new -o BatchMode=yes %SSH_USER%@%EC2_HOST% "docker pull %DOCKER_IMAGE%:latest && (docker rm -f shopease-container >/dev/null 2>&1 || true) && docker run -d --name shopease-container --restart unless-stopped -p 3000:3000 %DOCKER_IMAGE%:latest && sleep 5 && curl -fsS http://localhost:3000/health"
                    '''
                }

                echo 'ShopEase successfully deployed to AWS EC2!'
            }
        }
    }

    post {
        success {
            echo '======================================'
            echo 'ShopEase CI/CD Pipeline SUCCESSFUL!'
            echo 'Application deployed to AWS EC2.'
            echo 'Website: http://43.204.141.217:3000'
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
