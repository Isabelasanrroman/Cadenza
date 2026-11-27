import os
import psycopg2
from dotenv import load_dotenv
from psycopg2.extras import RealDictCursor

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))


def conectar_banco():
    return psycopg2.connect(os.getenv("DATABASE_URL"), connect_timeout=10)


def consultar(sql, valores=()):
    conexao = conectar_banco()
    try:
        cursor = conexao.cursor(cursor_factory=RealDictCursor)
        cursor.execute(sql, valores)
        resultado = cursor.fetchall()
        cursor.close()
        return resultado
    finally:
        conexao.close()


def executar(sql, valores=()):
    conexao = conectar_banco()
    try:
        cursor = conexao.cursor()
        cursor.execute(sql, valores)
        conexao.commit()
        cursor.close()
    except Exception:
        conexao.rollback()
        raise
    finally:
        conexao.close()
