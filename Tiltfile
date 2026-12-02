load('ext://secret', 'secret_from_dict')
load('./ops/tilt/config.tilt', 'get_config')
load('./ops/tilt/helpers.tilt', 'add_app', 'pick_env')
load('./ops/tilt/infrastructure/index.tilt', 'setup_infra')

allow_k8s_contexts('k3d-labgate')
default_registry('localhost:5000')

settings = get_config()
env = settings['env']

k8s_yaml(kustomize('ops/k8s/overlays/local', flags=['--enable-helm']), allow_duplicates=True)

setup_infra()

API_ENV_KEYS = [
    'DB_USER',
    'DB_PASSWORD',
    'DB_HOST',
    'DB_PORT',
    'DB_NAME',
    'JWT_SECRET',
    'JWT_EXPIRES_IN',
]

k8s_yaml(secret_from_dict(
    'api',
    namespace='labgate',
    inputs=pick_env(env, API_ENV_KEYS),
))

add_app(
    'api',
    node_image=settings['node_image'],
    kind='node',
    port_forwards=[3000],
    deps=[],
    labels=['api'],
    objects=[
        'api:ingress',
        'api:secret',
        'api:configmap',
        'api:networkpolicy',
    ],
)
