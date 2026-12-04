
pipeline {
    agent any

    environment {
        DOCKER_IMAGE = 'chandankum123/shopease'
    }

    stages {

stage('Check Jenkins Environment') {
    steps {
        echo 'Checking Jenkins tool access...'
        bat 'whoami'
        bat 'where node'
        bat 'node -v'
        bat 'npm -v'
        bat 'git --version'
        bat 'docker --version'
        bat 'docker info --format "{{.ServerVersion}}"'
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
                echo 'Running Jest tests...'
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
                echo 'Building ShopEase Docker image...'
                bat 'docker build -t %DOCKER_IMAGE%:%BUILD_NUMBER% -t %DOCKER_IMAGE%:latest .'
            }
        }

        

        stage('Push to Docker Hub') {
            steps {
                bat 'docker push %DOCKER_IMAGE%:%BUILD_NUMBER%'
                bat 'docker push %DOCKER_IMAGE%:latest'
            }
        }
    }

    post {
        success {
            echo 'ShopEase CI/CD pipeline completed successfully!'
        }
        failure {
            echo 'ShopEase pipeline failed. Check the console output.'
        }
    }
}
