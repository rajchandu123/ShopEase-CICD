
pipeline {
    agent any

    environment {
        DOCKER_IMAGE = 'chandankum123/shopease'
        EC2_HOST = '43.204.141.217'
    }

    stages {

        // Stage 1: Check Jenkins Environment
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

        // Stage 2: Install Dependencies
        stage('Install Dependencies') {
            steps {
                echo 'Installing project dependencies...'

                bat 'npm ci'
            }
        }

        // Stage 3: Run Automated Tests
        stage('Run Automated Tests') {
            steps {
                echo 'Running automated tests...'

                bat 'npm test'
            }
        }

        // Stage 4: Login to Docker Hub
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

        // Stage 5: Build Docker Image
        stage('Build Docker Image') {
            steps {
                echo 'Building ShopEase Docker image...'

                bat 'docker build -t %DOCKER_IMAGE%:%BUILD_NUMBER% -t %DOCKER_IMAGE%:latest .'
            }
        }

        // Stage 6: Push Docker Image
        stage('Push to Docker Hub') {
            steps {
                echo 'Pushing Docker images to Docker Hub...'

                bat 'docker push %DOCKER_IMAGE%:%BUILD_NUMBER%'
                bat 'docker push %DOCKER_IMAGE%:latest'
            }
        }

        // Stage 7: Deploy to AWS EC2
        stage('Deploy to AWS EC2') {
            steps {
                echo 'Connecting to AWS EC2...'

                withCredentials([sshUserPrivateKey(
                    credentialsId: 'shopease-ec2-ssh',
                    keyFileVariable: 'SSH_KEY',
                    usernameVariable: 'SSH_USER'
                )]) {
                    bat '''
                        icacls "%SSH_KEY%" /inheritance:r
                        icacls "%SSH_KEY%" /grant:r "SYSTEM:R"

                        ssh -i "%SSH_KEY%" -o StrictHostKeyChecking=accept-new -o BatchMode=yes %SSH_USER%@%EC2_HOST% "docker pull chandankum123/shopease:latest && (docker stop shopease-container || true) && (docker rm shopease-container || true) && docker run -d --name shopease-container --restart unless-stopped -p 3000:3000 chandankum123/shopease:latest && sleep 5 && docker exec shopease-container wget -qO- http://127.0.0.1:3000/health"
                    '''

                }

                echo 'ShopEase successfully deployed to AWS EC2!'
                echo 'Health check completed!'
            }
        }
    }

    // Post-build actions
    post {
        success {
            echo '======================================'
            echo 'ShopEase CI/CD Pipeline SUCCESSFUL!'
            echo 'Application deployed to AWS EC2.'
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
