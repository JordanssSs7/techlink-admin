from .models import UsuarioFoto


def versiones_foto(ids):
    """{id_usuario: versión} de las fotos de perfil que existen (la fecha sirve de versión para la caché del navegador)."""
    filas = UsuarioFoto.objects.filter(usuario_id__in=list(ids)).values_list('usuario_id', 'fecha_actualizacion')
    return {i: f.isoformat() for i, f in filas}
