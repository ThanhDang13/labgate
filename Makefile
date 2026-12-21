CLUSTER_NAME ?= labgate
NAMESPACE    ?= labgate
K3D_CONFIG   ?= ops/k3d/config.yaml
KUBE_DIR     := .kube
KUBE_CONFIG  := $(abspath $(KUBE_DIR)/config)

export KUBECONFIG := $(KUBE_CONFIG)

.DEFAULT_GOAL := help
.PHONY: help setup tls-local up down start stop clean status

help: ## Show available targets
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-12s\033[0m %s\n", $$1, $$2}'

# ==============================================================================
# Lifecycle
# ==============================================================================
setup: ## Create k3d cluster, kubeconfig, and default namespace
	@test -f "$(K3D_CONFIG)" || (echo "Error: $(K3D_CONFIG) not found" && exit 1)
	@mkdir -p $(KUBE_DIR)
	@if ! k3d cluster list | grep -q "$(CLUSTER_NAME)"; then \
		k3d cluster create --config $(K3D_CONFIG) --kubeconfig-update-default=false; \
	fi
	@k3d kubeconfig write $(CLUSTER_NAME) -o $(KUBE_CONFIG)
	@kubectl create namespace $(NAMESPACE) --dry-run=client -o yaml | kubectl apply -f -
	@kubectl config set-context --current --namespace=$(NAMESPACE)

tls-local: ## Generate and install the HTTPS certificate for the local API
	@bash ops/k3d/tls-local.sh

up: start ## Start cluster and run Tilt
	@tilt up

down: ## Tear down Tilt resources and stop cluster
	@-tilt down
	@$(MAKE) stop

start: ## Start existing cluster (runs setup if missing)
	@for c in $$(k3d cluster list --no-headers | awk '{print $$1}' | grep -v "^$(CLUSTER_NAME)$$"); do \
		echo "Stopping other cluster: $$c"; \
		k3d cluster stop "$$c" 2>/dev/null || true; \
		docker stop "$$c-registry" 2>/dev/null || true; \
	done
	
	@if ! k3d cluster list | grep -q "$(CLUSTER_NAME)"; then \
		$(MAKE) setup; \
	else \
		docker start $(CLUSTER_NAME)-registry 2>/dev/null || true; \
		k3d cluster start $(CLUSTER_NAME); \
		docker restart k3d-$(CLUSTER_NAME)-serverlb; \
		mkdir -p $(KUBE_DIR); \
		k3d kubeconfig write $(CLUSTER_NAME) -o $(KUBE_CONFIG); \
		kubectl config set-context --current --namespace=$(NAMESPACE); \
		echo "Waiting for nodes to be ready..."; \
		kubectl wait --for=condition=Ready nodes --all --timeout=90s; \
		kubectl get pods -A --no-headers | awk '/Unknown/ {print $$1, $$2}' | while read ns pod; do kubectl delete pod "$$pod" -n "$$ns" --force --grace-period=0; done; \
		echo "Waiting for CoreDNS..."; \
		kubectl wait --for=condition=Ready pods -l k8s-app=kube-dns -n kube-system --timeout=60s; \
	fi

stop: ## Stop cluster to free resources
	@k3d cluster stop $(CLUSTER_NAME)

clean: ## Delete cluster and local kubeconfig
	@-tilt down
	@k3d cluster delete $(CLUSTER_NAME)
	@rm -rf $(KUBE_DIR)

# ==============================================================================
# Inspection
# ==============================================================================
status: ## Show cluster and pod status
	@k3d cluster list
	@kubectl get pods 2>/dev/null || true
