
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
                echo 'Installing dependencies...'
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
                echo 'Building Docker image...'
                bat 'docker build -t %DOCKER_IMAGE%:%BUILD_NUMBER% -t %DOCKER_IMAGE%:latest .'
            }
        }

        stage('Push to Docker Hub') {
            steps {
                echo 'Pushing images to Docker Hub...'
                bat 'docker push %DOCKER_IMAGE%:%BUILD_NUMBER%'
                bat 'docker push %DOCKER_IMAGE%:latest'
            }
        }

        stage('Deploy to AWS EC2') {
            steps {
                echo 'Connecting to AWS EC2...'

                withCredentials([sshUserPrivateKey(
                    credentialsId: 'shopease-ec2-ssh',
                    keyFileVariable: 'SSH_KEY',
                    usernameVariable: 'SSH_USER'
                )]) {

                    bat '''
                        ssh -i "%SSH_KEY%" -o StrictHostKeyChecking=accept-new -o BatchMode=yes %SSH_USER%@%EC2_HOST% "docker pull chandankum123/shopease:latest && (docker stop shopease-container || true) && (docker rm shopease-container || true) && docker run -d --name shopease-container --restart unless-stopped -p 3000:3000 chandankum123/shopease:latest && sleep 5 && docker exec shopease-container node -e \\"fetch('http://127.0.0.1:3000/health').then(r => {if (!r.ok) process.exit(1)}).catch(() => process.exit(1))\\""
                    '''
                }

                echo 'AWS EC2 deployment and health check completed!'
            }
        }
    }

    post {
        success {
            echo 'ShopEase CI/CD pipeline completed successfully!'
        }

        failure {
            echo 'ShopEase pipeline failed. Check Console Output.'
        }
    }
}
