from django.db.models import OuterRef, Subquery
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import mixins, viewsets
from rest_framework.decorators import action

from auditoria.registro import registrar

from .models import Usuario, UsuarioFoto
from .pagination import UsuarioPagination
from .serializers import UsuarioSerializer


class UsuarioViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin,
                     mixins.UpdateModelMixin, viewsets.GenericViewSet):
    """Usuarios de TechLink: listar, ver y cambiar el rol o el estado con PATCH.

    Filtros: ?search=texto (nombres, apellidos o correo), ?rol=ESTUDIANTE|MENTOR|ADMIN, ?estado=ACTIVO|INACTIVO
    e ?ids=1,2,3 (por ejemplo, las personas que están en línea).
    Paginación (HU-45): ?page=1&page_size=12. La respuesta es {count, next, previous, results}.
    """

    serializer_class = UsuarioSerializer
    pagination_class = UsuarioPagination
    http_method_names = ['get', 'patch', 'head', 'options']
    filterset_fields = ['estado']
    search_fields = ['nombres', 'apellidos', 'correo']
    ordering_fields = ['nombres', 'fecha_registro']
    ordering = ['nombres', 'apellidos']

    def perform_update(self, serializer):
        # HU-59: se anota qué cambió (rol o estado) y de qué valor a cuál.
        antes = {'rol': serializer.instance.rol.nombre, 'estado': serializer.instance.estado}
        usuario = serializer.save()
        cambios = [f'{campo} {antes[campo]} → {nuevo}'
                   for campo, nuevo in (('rol', usuario.rol.nombre), ('estado', usuario.estado))
                   if antes[campo] != nuevo]
        if cambios:
            registrar(self.request, 'USUARIO_ACTUALIZADO', 'usuario', usuario.id,
                      f'{usuario.nombres} {usuario.apellidos} ({usuario.correo}): ' + ', '.join(cambios))

    def get_queryset(self):
        version_foto = UsuarioFoto.objects.filter(usuario=OuterRef('pk')).values('fecha_actualizacion')[:1]
        qs = Usuario.objects.select_related('rol', 'estudiante', 'mentor').annotate(foto_version=Subquery(version_foto))
        rol = self.request.query_params.get('rol')
        if rol:
            qs = qs.filter(rol__nombre=rol)
        ids = self.request.query_params.get('ids')
        if ids is not None:
            qs = qs.filter(pk__in=[int(i) for i in ids.split(',') if i.strip().isdigit()][:100])
        return qs

    @action(detail=True, methods=['get'])
    def foto(self, request, pk=None):
        """GET /api/usuarios/{id}/foto/: la foto de perfil (404 si no tiene). Se guarda en caché: su dirección lleva la versión."""
        foto = get_object_or_404(UsuarioFoto, pk=pk)
        respuesta = HttpResponse(bytes(foto.contenido), content_type=foto.tipo_contenido)
        respuesta['Cache-Control'] = 'private, max-age=86400'
        return respuesta
