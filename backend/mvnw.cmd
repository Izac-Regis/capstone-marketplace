@REM Maven Wrapper script for Windows
@echo off
set MAVEN_WRAPPER_PROPERTIES="%~dp0.mvn\wrapper\maven-wrapper.properties"

if exist "C:\Program Files\Java\jdk-21.0.12" (
    set "JAVA_HOME=C:\Program Files\Java\jdk-21.0.12"
    set "PATH=C:\Program Files\Java\jdk-21.0.12\bin;%PATH%"
)

set MAVEN_HOME=%USERPROFILE%\.m2\wrapper
if not exist "%MAVEN_HOME%" mkdir "%MAVEN_HOME%"

echo Running Maven via wrapper with JAVA_HOME=%JAVA_HOME%...
"%JAVA_HOME%\bin\java.exe" "-Dmaven.multiModuleProjectDirectory=%~dp0." -cp "%~dp0.mvn\wrapper\maven-wrapper.jar" org.apache.maven.wrapper.MavenWrapperMain %*
