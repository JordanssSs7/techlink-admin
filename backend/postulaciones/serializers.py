from django.db import connection
from rest_framework import serializers

from usuarios.fotos import versiones_foto

from .models import Postulacion


def cursos_de(postulacion_id):
    """Los cursos para los que se postuló (tabla postulacion_cursos, V36 del backend de usuario)."""
    with connection.cursor() as cursor:
        cursor.execute(
            'SELECT c.nombre FROM postulacion_cursos pc JOIN cursos c ON c.id_curso = pc.id_curso '
            'WHERE pc.id_postulacion = %s ORDER BY c.nombre', [postulacion_id])
        return [fila[0] for fila in cursor.fetchall()]


class PostulacionSerializer(serializers.ModelSerializer):
    """Una postulación a mentor tal como la ve el administrador (solo lectura)."""

    postulante = serializers.SerializerMethodField()
    correo = serializers.CharField(source='estudiante.usuario.correo', read_only=True)
    ciclo = serializers.IntegerField(source='estudiante.ciclo', read_only=True)
    cursos = serializers.SerializerMethodField()
    es_mentor = serializers.SerializerMethodField()
    usuario_id = serializers.IntegerField(source='estudiante.usuario_id', read_only=True)
    foto = serializers.SerializerMethodField()

    class Meta:
        model = Postulacion
        fields = ['id', 'usuario_id', 'foto', 'postulante', 'correo', 'ciclo', 'cursos', 'es_mentor', 'estado', 'comentario', 'nombre_archivo',
                  'tipo_contenido', 'tamano_bytes', 'fecha_envio', 'fecha_revision', 'motivo_revision']
        read_only_fields = fields

    def get_cursos(self, p):
        return cursos_de(p.id)

    def get_es_mentor(self, p):
        """True si quien postula ya es mentor: entonces pide dictar otros cursos."""
        return p.estudiante.usuario.rol_id is not None and p.estudiante.usuario.rol.nombre == 'MENTOR'

    def get_foto(self, p):
        return versiones_foto([p.estudiante.usuario_id]).get(p.estudiante.usuario_id)

    def get_postulante(self, p):
        usuario = p.estudiante.usuario
        return f'{usuario.nombres} {usuario.apellidos}'


class RechazoSerializer(serializers.Serializer):
    """RN-01: para rechazar una postulación el motivo es obligatorio."""

    motivo = serializers.CharField(
        max_length=500,
        trim_whitespace=True,
        error_messages={
            'required': 'El motivo es obligatorio para rechazar una postulación.',
            'blank': 'El motivo es obligatorio para rechazar una postulación.',
            'null': 'El motivo es obligatorio para rechazar una postulación.',
            'max_length': 'El motivo no puede superar los 500 caracteres.',
        },
    )
