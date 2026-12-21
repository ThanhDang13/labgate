#!/usr/bin/env bash
set -euo pipefail
umask 077

repo_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
host=api.labgate.localhost
tls_dir="$repo_dir/.kube/tls"
ca="$tls_dir/ca.crt"
cert="$tls_dir/api.crt"
key="$tls_dir/api.key"
kubectl_local=(kubectl --kubeconfig "$repo_dir/.kube/config" --context k3d-labgate --namespace labgate --request-timeout=15s)

command -v openssl >/dev/null || { echo "OpenSSL is required (use the Nix dev shell)." >&2; exit 1; }
mkdir -p "$tls_dir"

if [[ ! -s "$key" ]] || ! openssl verify -purpose sslserver -verify_hostname "$host" -CAfile "$ca" "$cert" >/dev/null 2>&1; then
  work="$(mktemp -d "$tls_dir/.generate.XXXXXX")"
  trap 'rm -rf -- "$work"' EXIT

  openssl req -x509 -newkey rsa:3072 -noenc -sha256 -days 90 \
    -subj '/CN=LabGate Local Development CA' -addext 'basicConstraints=critical,CA:TRUE,pathlen:0' \
    -addext 'keyUsage=critical,keyCertSign,cRLSign' -keyout "$work/ca.key" -out "$work/ca.crt"
  openssl req -new -newkey rsa:2048 -noenc -subj "/CN=$host" -keyout "$work/api.key" -out "$work/api.csr"
  cat > "$work/api.ext" <<EXT
basicConstraints=critical,CA:FALSE
keyUsage=critical,digitalSignature,keyEncipherment
extendedKeyUsage=serverAuth
subjectAltName=DNS:$host
EXT
  openssl x509 -req -sha256 -days 90 -in "$work/api.csr" -CA "$work/ca.crt" -CAkey "$work/ca.key" \
    -CAcreateserial -extfile "$work/api.ext" -out "$work/api.crt"
  openssl verify -purpose sslserver -verify_hostname "$host" -CAfile "$work/ca.crt" "$work/api.crt"
  mv -- "$work/ca.crt" "$work/api.crt" "$work/api.key" "$tls_dir/"
fi

"${kubectl_local[@]}" create secret tls api-local-tls --cert="$cert" --key="$key" --dry-run=client -o yaml |
  "${kubectl_local[@]}" apply --server-side --field-manager=labgate-local-tls -f -
printf 'Trust this CA only for local testing: %s\n' "$ca"
