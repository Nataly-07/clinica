@echo off
echo Exportando base de datos clinica_db...

REM Cambiar al directorio de MySQL de XAMPP
cd C:\xampp\mysql\bin

REM Exportar la base de datos
mysqldump -u root -pAdmin -P 3307 clinica_db > "C:\xampp\htdocs\clinica_odontologica\clinica_db_backup.sql"

echo Exportacion completada!
echo Archivo guardado en: C:\xampp\htdocs\clinica_odontologica\clinica_db_backup.sql
pause
