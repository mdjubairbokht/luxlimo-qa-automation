// Declarative pipeline for the Lux Limo Selenium suite.
// Jenkins needs: NodeJS plugin (tool named "node22"), JUnit plugin, HTML Publisher plugin,
// and Chrome/Firefox/Edge installed on the agent (or a Selenium Grid in SELENIUM_REMOTE_URL).
pipeline {
  agent any

  tools { nodejs 'node22' }

  parameters {
    choice(name: 'SUITE', choices: ['@smoke', '@regression', '@e2e', 'ALL'], description: 'Tagged suite to run')
    choice(name: 'BROWSER', choices: ['chrome', 'firefox', 'edge'], description: 'Browser')
    choice(name: 'DEVICE', choices: ['desktop', 'mobile'], description: 'Viewport profile')
    string(name: 'BASE_URL', defaultValue: 'https://luxlimotrans.com', description: 'Site under test')
    string(name: 'SELENIUM_REMOTE_URL', defaultValue: '', description: 'Optional Selenium Grid URL')
  }

  triggers {
    cron('H 5 * * *')            // nightly
    pollSCM('H/15 * * * *')      // or replace with a GitHub webhook
  }

  options {
    timestamps()
    timeout(time: 30, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '30'))
    disableConcurrentBuilds()
  }

  environment {
    HEADLESS = 'true'
    ALLOW_SUBMIT = 'false'
    BASE_URL = "${params.BASE_URL}"
    BROWSER = "${params.BROWSER}"
    DEVICE = "${params.DEVICE}"
    SELENIUM_REMOTE_URL = "${params.SELENIUM_REMOTE_URL}"
    // Login tests: add a "Username with password" credential with ID luxlimo-test-user,
    // then set USE_TEST_USER=true on the job. Smoke tests don't need it.
    USE_TEST_USER = 'false'
  }

  stages {
    stage('Checkout') {
      steps { checkout scm }
    }
    stage('Install') {
      steps {
        script { isUnix() ? sh('npm ci') : bat('npm ci') }
      }
    }
    stage('Type check') {
      steps {
        script { isUnix() ? sh('npm run build') : bat('npm run build') }
      }
    }
    stage('Run tests') {
      steps {
        script {
          def grep = params.SUITE == 'ALL' ? '' : "--grep \"${params.SUITE}\""
          def cmd = "npx mocha ${grep} --reporter mocha-multi-reporters --reporter-options configFile=reporter-config.json"
          if (env.USE_TEST_USER == 'true') {
            withCredentials([usernamePassword(credentialsId: 'luxlimo-test-user',
                usernameVariable: 'TEST_USER_EMAIL', passwordVariable: 'TEST_USER_PASSWORD')]) {
              isUnix() ? sh(cmd) : bat(cmd)
            }
          } else {
            isUnix() ? sh(cmd) : bat(cmd)
          }
        }
      }
    }
  }

  post {
    always {
      junit allowEmptyResults: true, testResults: 'reports/junit/*.xml'
      publishHTML(target: [
        reportName: 'Lux Limo QA Report',
        reportDir: 'reports/html',
        reportFiles: 'luxlimo-report.html',
        keepAll: true, alwaysLinkToLastBuild: true, allowMissing: true
      ])
      archiveArtifacts artifacts: 'reports/**', allowEmptyArchive: true
    }
    failure {
      echo "Tests failed — open 'Lux Limo QA Report' for screenshots of each failure."
    }
  }
}
