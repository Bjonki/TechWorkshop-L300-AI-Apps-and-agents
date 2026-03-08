#!/usr/bin/env bash
#
# Non-Destructive Azure Migration Script for Agentic Engineering Workbench
# 
# Migrates Azure resources to the new AEW naming convention using a 
# create-new-and-switch strategy to minimize downtime and risk.
#
# STRATEGY:
# - Create new resources alongside old ones
# - Update configuration to use new resources
# - Validate functionality
# - Only delete old resources after explicit confirmation
#
# Usage:
#   ./migrate-azure-resources.sh --phase 1 --environment dev --resource-group "my-rg"
#   ./migrate-azure-resources.sh --phase 2 --environment dev --dry-run
#
# Generated: March 6, 2026
# Platform: Agentic Engineering Workbench (AEW)

set -euo pipefail

# ═══════════════════════════════════════════════════════════════════════════════
# Configuration
# ═══════════════════════════════════════════════════════════════════════════════

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STATE_FILE="${SCRIPT_DIR}/migration-state.json"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
GRAY='\033[0;90m'
NC='\033[0m' # No Color

# Defaults
PHASE=""
ENVIRONMENT=""
RESOURCE_GROUP=""
LOCATION="eastus"
DRY_RUN=false
SKIP_CONFIRMATION=false

# ═══════════════════════════════════════════════════════════════════════════════
# Functions
# ═══════════════════════════════════════════════════════════════════════════════

print_phase() { echo -e "\n${CYAN}$1${NC}"; }
print_step() { echo -e "  → $1"; }
print_success() { echo -e "  ${GREEN}✓ $1${NC}"; }
print_warn() { echo -e "  ${YELLOW}⚠️  $1${NC}"; }
print_err() { echo -e "  ${RED}❌ $1${NC}"; }
print_info() { echo -e "  ${GRAY}ℹ️  $1${NC}"; }
print_dry_run() { echo -e "  ${MAGENTA}[DRY RUN] $1${NC}"; }

confirm_step() {
    if [ "$SKIP_CONFIRMATION" = true ]; then
        return 0
    fi
    
    read -p "$1 (yes/no): " response
    [ "$response" = "yes" ]
}

usage() {
    cat << EOF
Usage: $0 [OPTIONS]

Options:
    --phase, -p         Phase to execute (1-5)
    --environment, -e   Target environment (dev, stg, prod)
    --resource-group    Source resource group name
    --location          Azure location (default: eastus)
    --dry-run           Show what would happen without making changes
    --skip-confirmation Skip confirmation prompts (use with caution)
    --help, -h          Show this help message

Examples:
    $0 --phase 1 --environment dev --resource-group "my-rg"
    $0 --phase 2 --environment dev --dry-run
    $0 -p 3 -e prod

EOF
    exit 0
}

# ═══════════════════════════════════════════════════════════════════════════════
# Parse Arguments
# ═══════════════════════════════════════════════════════════════════════════════

while [[ $# -gt 0 ]]; do
    case $1 in
        --phase|-p)
            PHASE="$2"
            shift 2
            ;;
        --environment|-e)
            ENVIRONMENT="$2"
            shift 2
            ;;
        --resource-group)
            RESOURCE_GROUP="$2"
            shift 2
            ;;
        --location)
            LOCATION="$2"
            shift 2
            ;;
        --dry-run)
            DRY_RUN=true
            shift
            ;;
        --skip-confirmation)
            SKIP_CONFIRMATION=true
            shift
            ;;
        --help|-h)
            usage
            ;;
        *)
            echo "Unknown option: $1"
            usage
            ;;
    esac
done

# Validate required arguments
if [ -z "$PHASE" ]; then
    echo "Error: --phase is required"
    usage
fi

if [ -z "$ENVIRONMENT" ]; then
    echo "Error: --environment is required"
    usage
fi

if [[ ! "$PHASE" =~ ^[1-5]$ ]]; then
    echo "Error: Phase must be 1-5"
    exit 1
fi

if [[ ! "$ENVIRONMENT" =~ ^(dev|stg|prod)$ ]]; then
    echo "Error: Environment must be dev, stg, or prod"
    exit 1
fi

# Generate unique suffix
SUBSCRIPTION_ID=$(az account show --query id -o tsv 2>/dev/null || echo "")
if [ -z "$SUBSCRIPTION_ID" ]; then
    echo "Error: Not logged in to Azure CLI. Run 'az login' first."
    exit 1
fi
UNIQUE_SUFFIX=$(echo "$SUBSCRIPTION_ID" | cut -c1-5 | tr '[:upper:]' '[:lower:]')

# New naming convention
declare -A NEW_NAMES=(
    ["ResourceGroup"]="rg-aew-${ENVIRONMENT}-${LOCATION}"
    ["AIServices"]="aif-aew-${ENVIRONMENT}-${UNIQUE_SUFFIX}"
    ["AIProject"]="proj-aew-${ENVIRONMENT}-${UNIQUE_SUFFIX}"
    ["CosmosAccount"]="cosmos-aew-${ENVIRONMENT}-${UNIQUE_SUFFIX}"
    ["CosmosDatabase"]="workbench"
    ["CosmosContainer"]="catalog"
    ["StorageAccount"]="staew${ENVIRONMENT}${UNIQUE_SUFFIX}"
    ["StorageContainer"]="workbench-data"
    ["GptDeployment"]="gpt-4o-mini"
    ["EmbeddingDeployment"]="text-embedding-3-large"
    ["Phi4Deployment"]="phi-4"
)

declare -A OLD_NAMES=(
    ["GptDeployment"]="gpt-5-mini"
    ["Phi4Deployment"]="Phi-4"
    ["CosmosDatabase"]="zava"
    ["CosmosContainer"]="product_catalog"
    ["StorageContainer"]="zava"
)

# ═══════════════════════════════════════════════════════════════════════════════
# Header
# ═══════════════════════════════════════════════════════════════════════════════

echo ""
echo -e "${CYAN}═══════════════════════════════════════════════════════════════════════════════${NC}"
echo -e "${CYAN}  AZURE MIGRATION - Agentic Engineering Workbench${NC}"
echo -e "${CYAN}═══════════════════════════════════════════════════════════════════════════════${NC}"
echo -e "  Phase       : ${PHASE} of 5"
echo -e "  Environment : ${ENVIRONMENT}"
echo -e "  Location    : ${LOCATION}"
echo -e "  Dry Run     : ${DRY_RUN}"
echo -e "${CYAN}═══════════════════════════════════════════════════════════════════════════════${NC}"

if [ "$DRY_RUN" = true ]; then
    echo ""
    print_warn "DRY RUN MODE - No changes will be made"
fi

# ═══════════════════════════════════════════════════════════════════════════════
# PHASE 1: Discovery and Preparation
# ═══════════════════════════════════════════════════════════════════════════════

if [ "$PHASE" -eq 1 ]; then
    print_phase "PHASE 1: Discovery and Preparation"
    echo "─────────────────────────────────────────────────────────────────────────────"
    print_info "This phase discovers existing resources and prepares for migration."
    print_info "STATUS: ✅ SAFE TO AUTOMATE - No changes made"
    echo ""
    
    # Step 1.1: Verify Azure CLI login
    print_step "Verifying Azure CLI login..."
    ACCOUNT_NAME=$(az account show --query "user.name" -o tsv 2>/dev/null)
    SUBSCRIPTION_NAME=$(az account show --query "name" -o tsv 2>/dev/null)
    print_success "Logged in as: $ACCOUNT_NAME"
    print_success "Subscription: $SUBSCRIPTION_NAME"
    
    # Step 1.2: Find source resource group if not specified
    if [ -z "$RESOURCE_GROUP" ]; then
        print_step "Searching for project resource groups..."
        
        mapfile -t GROUPS < <(az group list --query "[?contains(name,'workshop') || contains(name,'zava') || contains(name,'l300') || contains(name,'ai')].name" -o tsv)
        
        if [ ${#GROUPS[@]} -gt 0 ]; then
            echo ""
            echo -e "  ${YELLOW}Found candidate resource groups:${NC}"
            for i in "${!GROUPS[@]}"; do
                echo "    [$((i+1))] ${GROUPS[$i]}"
            done
            echo ""
            read -p "  Enter number to select (or type name directly): " selection
            
            if [[ "$selection" =~ ^[0-9]+$ ]]; then
                RESOURCE_GROUP="${GROUPS[$((selection-1))]}"
            else
                RESOURCE_GROUP="$selection"
            fi
        fi
    fi
    
    if [ -z "$RESOURCE_GROUP" ]; then
        print_err "No resource group specified or found."
        exit 1
    fi
    
    print_success "Using resource group: $RESOURCE_GROUP"
    
    # Step 1.3: Discover existing resources
    print_step "Discovering existing resources..."
    
    # Find Azure OpenAI / Cognitive Services
    AOAI_RESOURCE=$(az cognitiveservices account list -g "$RESOURCE_GROUP" \
        --query "[?kind=='OpenAI' || kind=='AIServices'] | [0].name" -o tsv 2>/dev/null || echo "")
    
    if [ -n "$AOAI_RESOURCE" ]; then
        print_success "Found Cognitive Services: $AOAI_RESOURCE"
        
        # Get deployments
        print_step "Listing model deployments..."
        echo ""
        echo -e "  ${YELLOW}Current deployments:${NC}"
        
        while IFS=$'\t' read -r name model_name; do
            if [ "$name" != "$model_name" ]; then
                echo -e "    ${YELLOW}⚠️  $name → $model_name (needs migration)${NC}"
            else
                echo -e "    ${GREEN}✓ $name (OK)${NC}"
            fi
        done < <(az cognitiveservices account deployment list \
            -n "$AOAI_RESOURCE" -g "$RESOURCE_GROUP" \
            --query "[].{name:name, model:properties.model.name}" -o tsv 2>/dev/null)
    else
        print_warn "No Cognitive Services accounts found"
    fi
    
    # Find Cosmos DB
    COSMOS_ACCOUNT=$(az cosmosdb list -g "$RESOURCE_GROUP" --query "[0].name" -o tsv 2>/dev/null || echo "")
    if [ -n "$COSMOS_ACCOUNT" ]; then
        print_success "Found Cosmos DB: $COSMOS_ACCOUNT"
    fi
    
    # Find Storage
    STORAGE_ACCOUNT=$(az storage account list -g "$RESOURCE_GROUP" --query "[0].name" -o tsv 2>/dev/null || echo "")
    if [ -n "$STORAGE_ACCOUNT" ]; then
        print_success "Found Storage: $STORAGE_ACCOUNT"
    fi
    
    # Step 1.4: Show migration plan
    echo ""
    echo "─────────────────────────────────────────────────────────────────────────────"
    echo -e "  ${CYAN}MIGRATION PLAN SUMMARY${NC}"
    echo "─────────────────────────────────────────────────────────────────────────────"
    echo ""
    echo "  New Resource Names:"
    echo "    Resource Group    : ${NEW_NAMES[ResourceGroup]}"
    echo "    AI Services       : ${NEW_NAMES[AIServices]}"
    echo "    GPT Deployment    : ${NEW_NAMES[GptDeployment]}"
    echo "    Cosmos Database   : ${NEW_NAMES[CosmosDatabase]}"
    echo "    Storage Container : ${NEW_NAMES[StorageContainer]}"
    echo ""
    
    # Save state for next phases
    cat > "$STATE_FILE" << EOF
{
    "Timestamp": "$(date '+%Y-%m-%d %H:%M:%S')",
    "SourceResourceGroup": "$RESOURCE_GROUP",
    "Environment": "$ENVIRONMENT",
    "Location": "$LOCATION",
    "AOAIResource": "$AOAI_RESOURCE",
    "Phase1Complete": true
}
EOF
    
    print_success "State saved to: $STATE_FILE"
    echo ""
    echo "─────────────────────────────────────────────────────────────────────────────"
    echo -e "  ${CYAN}NEXT STEPS${NC}"
    echo "─────────────────────────────────────────────────────────────────────────────"
    echo ""
    echo "  ✅ Phase 1 complete. Review the plan above."
    echo ""
    echo -e "  ${YELLOW}To continue:${NC}"
    echo "    ./migrate-azure-resources.sh --phase 2 --environment $ENVIRONMENT --resource-group '$RESOURCE_GROUP'"
    echo ""
fi

# ═══════════════════════════════════════════════════════════════════════════════
# PHASE 2: Create New Model Deployments (Non-Destructive)
# ═══════════════════════════════════════════════════════════════════════════════

if [ "$PHASE" -eq 2 ]; then
    print_phase "PHASE 2: Create New Model Deployments"
    echo "─────────────────────────────────────────────────────────────────────────────"
    print_info "This phase creates NEW deployments alongside existing ones."
    print_info "STATUS: ✅ SAFE - Creates new resources, does not modify existing"
    echo ""
    
    # Load state
    if [ ! -f "$STATE_FILE" ]; then
        print_err "State file not found. Run Phase 1 first."
        exit 1
    fi
    
    AOAI_RESOURCE=$(jq -r '.AOAIResource' "$STATE_FILE")
    SOURCE_RG=$(jq -r '.SourceResourceGroup' "$STATE_FILE")
    
    if [ -z "$AOAI_RESOURCE" ] || [ "$AOAI_RESOURCE" = "null" ]; then
        print_err "No Azure OpenAI resource found in state. Re-run Phase 1."
        exit 1
    fi
    
    print_step "Using Cognitive Services account: $AOAI_RESOURCE"
    print_step "Resource Group: $SOURCE_RG"
    
    # Get existing deployment details
    print_step "Getting existing deployment configurations..."
    
    # Step 2.1: Create new GPT deployment
    echo ""
    echo -e "  ${YELLOW}┌─────────────────────────────────────────────────────────────────────────┐${NC}"
    echo -e "  ${YELLOW}│  Creating NEW GPT Deployment                                           │${NC}"
    echo -e "  ${YELLOW}│  Old: gpt-5-mini  →  New: gpt-4o-mini                                  │${NC}"
    echo -e "  ${YELLOW}└─────────────────────────────────────────────────────────────────────────┘${NC}"
    
    # Check for existing old deployment
    OLD_GPT_INFO=$(az cognitiveservices account deployment show \
        -n "$AOAI_RESOURCE" -g "$SOURCE_RG" \
        --deployment-name "${OLD_NAMES[GptDeployment]}" 2>/dev/null || echo "")
    
    if [ -z "$OLD_GPT_INFO" ]; then
        print_warn "Existing deployment '${OLD_NAMES[GptDeployment]}' not found. Using defaults."
        GPT_MODEL="gpt-4o-mini"
        GPT_VERSION="2024-07-18"
        GPT_CAPACITY="10"
    else
        GPT_MODEL=$(echo "$OLD_GPT_INFO" | jq -r '.properties.model.name')
        GPT_VERSION=$(echo "$OLD_GPT_INFO" | jq -r '.properties.model.version')
        GPT_CAPACITY=$(echo "$OLD_GPT_INFO" | jq -r '.sku.capacity')
        print_info "Source deployment: model=$GPT_MODEL, version=$GPT_VERSION, capacity=$GPT_CAPACITY"
    fi
    
    # Check if new deployment already exists
    EXISTING_NEW=$(az cognitiveservices account deployment show \
        -n "$AOAI_RESOURCE" -g "$SOURCE_RG" \
        --deployment-name "${NEW_NAMES[GptDeployment]}" 2>/dev/null || echo "")
    
    if [ -n "$EXISTING_NEW" ]; then
        print_warn "Deployment '${NEW_NAMES[GptDeployment]}' already exists. Skipping creation."
    else
        CMD="az cognitiveservices account deployment create \\
    --name $AOAI_RESOURCE \\
    --resource-group $SOURCE_RG \\
    --deployment-name ${NEW_NAMES[GptDeployment]} \\
    --model-name $GPT_MODEL \\
    --model-version $GPT_VERSION \\
    --model-format OpenAI \\
    --sku-capacity $GPT_CAPACITY \\
    --sku-name Standard"
        
        if [ "$DRY_RUN" = true ]; then
            print_dry_run "Would execute:"
            echo -e "  ${GRAY}$CMD${NC}"
        else
            if [ "$SKIP_CONFIRMATION" = false ]; then
                echo ""
                echo -e "  ${GRAY}Command to execute:${NC}"
                echo -e "  ${GRAY}$CMD${NC}"
                echo ""
                if confirm_step "Create GPT deployment '${NEW_NAMES[GptDeployment]}'?"; then
                    eval "$CMD"
                    print_success "Created deployment: ${NEW_NAMES[GptDeployment]}"
                else
                    print_warn "Skipped GPT deployment creation"
                fi
            else
                eval "$CMD"
                print_success "Created deployment: ${NEW_NAMES[GptDeployment]}"
            fi
        fi
    fi
    
    # Step 2.2: Create new Phi-4 deployment
    echo ""
    echo -e "  ${YELLOW}┌─────────────────────────────────────────────────────────────────────────┐${NC}"
    echo -e "  ${YELLOW}│  Creating NEW Phi-4 Deployment                                         │${NC}"
    echo -e "  ${YELLOW}│  Old: Phi-4  →  New: phi-4                                             │${NC}"
    echo -e "  ${YELLOW}└─────────────────────────────────────────────────────────────────────────┘${NC}"
    
    OLD_PHI4_INFO=$(az cognitiveservices account deployment show \
        -n "$AOAI_RESOURCE" -g "$SOURCE_RG" \
        --deployment-name "${OLD_NAMES[Phi4Deployment]}" 2>/dev/null || echo "")
    
    if [ -z "$OLD_PHI4_INFO" ]; then
        print_warn "Existing deployment '${OLD_NAMES[Phi4Deployment]}' not found. Skipping."
    else
        PHI4_MODEL=$(echo "$OLD_PHI4_INFO" | jq -r '.properties.model.name')
        PHI4_VERSION=$(echo "$OLD_PHI4_INFO" | jq -r '.properties.model.version')
        PHI4_CAPACITY=$(echo "$OLD_PHI4_INFO" | jq -r '.sku.capacity')
        
        EXISTING_PHI4=$(az cognitiveservices account deployment show \
            -n "$AOAI_RESOURCE" -g "$SOURCE_RG" \
            --deployment-name "${NEW_NAMES[Phi4Deployment]}" 2>/dev/null || echo "")
        
        if [ -n "$EXISTING_PHI4" ]; then
            print_warn "Deployment '${NEW_NAMES[Phi4Deployment]}' already exists. Skipping."
        else
            CMD="az cognitiveservices account deployment create \\
    --name $AOAI_RESOURCE \\
    --resource-group $SOURCE_RG \\
    --deployment-name ${NEW_NAMES[Phi4Deployment]} \\
    --model-name $PHI4_MODEL \\
    --model-version $PHI4_VERSION \\
    --model-format OpenAI \\
    --sku-capacity $PHI4_CAPACITY \\
    --sku-name Standard"
            
            if [ "$DRY_RUN" = true ]; then
                print_dry_run "Would execute:"
                echo -e "  ${GRAY}$CMD${NC}"
            else
                if [ "$SKIP_CONFIRMATION" = false ]; then
                    if confirm_step "Create Phi-4 deployment '${NEW_NAMES[Phi4Deployment]}'?"; then
                        eval "$CMD"
                        print_success "Created deployment: ${NEW_NAMES[Phi4Deployment]}"
                    else
                        print_warn "Skipped Phi-4 deployment creation"
                    fi
                else
                    eval "$CMD"
                    print_success "Created deployment: ${NEW_NAMES[Phi4Deployment]}"
                fi
            fi
        fi
    fi
    
    # Verify
    echo ""
    print_step "Verifying deployments..."
    az cognitiveservices account deployment list \
        -n "$AOAI_RESOURCE" -g "$SOURCE_RG" \
        --query "[].{Name:name, Model:properties.model.name, Status:properties.provisioningState}" \
        -o table
    
    # Update state
    jq '. + {"Phase2Complete": true}' "$STATE_FILE" > "${STATE_FILE}.tmp" && mv "${STATE_FILE}.tmp" "$STATE_FILE"
    
    echo ""
    echo "─────────────────────────────────────────────────────────────────────────────"
    echo -e "  ${MAGENTA}⏸️  VALIDATION CHECKPOINT${NC}"
    echo "─────────────────────────────────────────────────────────────────────────────"
    echo ""
    echo -e "  ${YELLOW}Before proceeding to Phase 3, verify:${NC}"
    echo ""
    echo "  1. New deployments are in 'Succeeded' state"
    echo "  2. Test new deployments with a simple API call:"
    echo ""
    echo -e '     ${GRAY}curl $ENDPOINT/openai/deployments/'"${NEW_NAMES[GptDeployment]}"'/chat/completions \${NC}'
    echo -e '     ${GRAY}  -H "api-key: $API_KEY" \${NC}'
    echo -e '     ${GRAY}  -H "Content-Type: application/json" \${NC}'
    echo -e '     ${GRAY}  -d '"'"'{"messages":[{"role":"user","content":"Hello"}]}'"'"'${NC}'
    echo ""
    echo -e "  ${YELLOW}To continue:${NC}"
    echo "    ./migrate-azure-resources.sh --phase 3 --environment $ENVIRONMENT"
    echo ""
fi

# ═══════════════════════════════════════════════════════════════════════════════
# PHASE 3: Update Configuration (Non-Destructive)
# ═══════════════════════════════════════════════════════════════════════════════

if [ "$PHASE" -eq 3 ]; then
    print_phase "PHASE 3: Update Configuration"
    echo "─────────────────────────────────────────────────────────────────────────────"
    print_info "This phase generates new .env configuration pointing to new resources."
    print_info "STATUS: ✅ SAFE - Generates new config file, preserves original"
    echo ""
    
    # Load state
    if [ ! -f "$STATE_FILE" ]; then
        print_err "State file not found. Run Phase 1 first."
        exit 1
    fi
    
    AOAI_RESOURCE=$(jq -r '.AOAIResource' "$STATE_FILE")
    SOURCE_RG=$(jq -r '.SourceResourceGroup' "$STATE_FILE")
    
    # Get endpoint
    print_step "Getting Azure OpenAI endpoint..."
    ENDPOINT=$(az cognitiveservices account show \
        -n "$AOAI_RESOURCE" -g "$SOURCE_RG" \
        --query "properties.endpoint" -o tsv)
    
    print_success "Endpoint: $ENDPOINT"
    
    # Generate new .env file
    SRC_DIR="$(dirname "$SCRIPT_DIR")"
    NEW_ENV_PATH="${SRC_DIR}/src/.env.aew"
    
    print_step "Generating new environment configuration..."
    
    cat > "$NEW_ENV_PATH" << EOF
# ═══════════════════════════════════════════════════════════════════════════════
# Agentic Engineering Workbench (AEW) Configuration
# Generated: $(date '+%Y-%m-%d %H:%M:%S')
# Migration Phase: 3
# ═══════════════════════════════════════════════════════════════════════════════

# OpenTelemetry (keep standard names)
OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT="true"
AZURE_TRACING_GEN_AI_CONTENT_RECORDING_ENABLED="true"

# ═══════════════════════════════════════════════════════════════════════════════
# Microsoft Foundry
# ═══════════════════════════════════════════════════════════════════════════════
FOUNDRY_ENDPOINT="<FILL_IN_FROM_AZURE_PORTAL>"
FOUNDRY_KEY="<FILL_IN_OR_USE_MANAGED_IDENTITY>"
FOUNDRY_API_VERSION="2025-01-01-preview"

# ═══════════════════════════════════════════════════════════════════════════════
# Azure OpenAI - GPT (MIGRATED)
# ═══════════════════════════════════════════════════════════════════════════════
# OLD: gpt_deployment="gpt-5-mini"
# NEW: Using model name as deployment name
gpt_endpoint="${ENDPOINT}"
gpt_deployment="${NEW_NAMES[GptDeployment]}"
gpt_api_key="<FILL_IN_OR_USE_MANAGED_IDENTITY>"
gpt_api_version="2025-01-01-preview"

# ═══════════════════════════════════════════════════════════════════════════════
# Azure OpenAI - Embeddings (UNCHANGED)
# ═══════════════════════════════════════════════════════════════════════════════
embedding_endpoint="${ENDPOINT}"
embedding_deployment="text-embedding-3-large"
embedding_api_key="<FILL_IN_OR_USE_MANAGED_IDENTITY>"
embedding_api_version="2025-01-01-preview"

# ═══════════════════════════════════════════════════════════════════════════════
# Azure OpenAI - Phi-4 (MIGRATED)
# ═══════════════════════════════════════════════════════════════════════════════
# OLD: phi_4_deployment="Phi-4"
# NEW: Lowercase for consistency
phi_4_endpoint="${ENDPOINT}"
phi_4_deployment="${NEW_NAMES[Phi4Deployment]}"
phi_4_api_key="<FILL_IN_OR_USE_MANAGED_IDENTITY>"
phi_4_api_version="2024-05-01-preview"

# ═══════════════════════════════════════════════════════════════════════════════
# Storage Account
# ═══════════════════════════════════════════════════════════════════════════════
blob_connection_string="<FILL_IN_FROM_AZURE_PORTAL>"
storage_account_name="<FILL_IN>"
storage_container_name="zava"

# ═══════════════════════════════════════════════════════════════════════════════
# Cosmos DB
# ═══════════════════════════════════════════════════════════════════════════════
COSMOS_ENDPOINT="<FILL_IN_FROM_AZURE_PORTAL>"
COSMOS_KEY="<FILL_IN_OR_USE_MANAGED_IDENTITY>"
DATABASE_NAME="zava"
CONTAINER_NAME="product_catalog"

# ═══════════════════════════════════════════════════════════════════════════════
# Application Insights
# ═══════════════════════════════════════════════════════════════════════════════
APPLICATIONINSIGHTS_CONNECTION_STRING="<FILL_IN_FROM_AZURE_PORTAL>"

# ═══════════════════════════════════════════════════════════════════════════════
# MCP Server
# ═══════════════════════════════════════════════════════════════════════════════
MCP_SERVER_URL="http://localhost:8000/mcp-inventory/sse"

# ═══════════════════════════════════════════════════════════════════════════════
# Agent IDs (Foundry Registration - Keep Stable)
# ═══════════════════════════════════════════════════════════════════════════════
customer_loyalty="customer-loyalty"
inventory_agent="inventory-agent"
interior_designer="interior-designer"
cora="cora"
cart_manager="cart-manager"
handoff_service="handoff-service"
EOF

    if [ "$DRY_RUN" = true ]; then
        print_dry_run "Would create: $NEW_ENV_PATH"
        echo ""
        echo -e "  ${GRAY}Preview of .env.aew:${NC}"
        head -30 "$NEW_ENV_PATH" || true
        rm -f "$NEW_ENV_PATH"
    else
        print_success "Created: $NEW_ENV_PATH"
    fi
    
    # Update state
    jq '. + {"Phase3Complete": true, "NewEnvPath": "'"$NEW_ENV_PATH"'"}' "$STATE_FILE" > "${STATE_FILE}.tmp" && mv "${STATE_FILE}.tmp" "$STATE_FILE"
    
    echo ""
    echo "─────────────────────────────────────────────────────────────────────────────"
    echo -e "  ${MAGENTA}⏸️  MANUAL ACTION REQUIRED${NC}"
    echo "─────────────────────────────────────────────────────────────────────────────"
    echo ""
    echo -e "  1. ${YELLOW}Review the generated file:${NC}"
    echo "     $NEW_ENV_PATH"
    echo ""
    echo "  2. Fill in the <FILL_IN_*> placeholders with actual values"
    echo ""
    echo -e "  3. ${YELLOW}Test with the new config:${NC}"
    echo "     cd src"
    echo "     cp .env .env.backup"
    echo "     cp .env.aew .env"
    echo '     python -c "from utils.env_utils import load_env_vars; print(load_env_vars())"'
    echo ""
    echo "  4. Start the application and verify it works"
    echo ""
    echo -e "  5. ${YELLOW}If issues, restore backup:${NC}"
    echo "     cp .env.backup .env"
    echo ""
    echo -e "  ${YELLOW}To continue (after validation):${NC}"
    echo "    ./migrate-azure-resources.sh --phase 4 --environment $ENVIRONMENT"
    echo ""
fi

# ═══════════════════════════════════════════════════════════════════════════════
# PHASE 4: Data Migration (Optional)
# ═══════════════════════════════════════════════════════════════════════════════

if [ "$PHASE" -eq 4 ]; then
    print_phase "PHASE 4: Data Migration (Optional)"
    echo "─────────────────────────────────────────────────────────────────────────────"
    print_info "This phase migrates data to new containers/databases."
    print_info "STATUS: ⚠️  REQUIRES MANUAL CONFIRMATION - Modifies data"
    echo ""
    
    print_warn "Data migration is OPTIONAL and can be done later."
    print_warn "The application will work with old container/database names."
    echo ""
    
    if ! confirm_step "Do you want to proceed with data migration?"; then
        print_info "Skipping data migration. You can run Phase 4 later."
        echo ""
        echo -e "  ${YELLOW}To continue to cleanup phase:${NC}"
        echo "    ./migrate-azure-resources.sh --phase 5 --environment $ENVIRONMENT"
        exit 0
    fi
    
    SOURCE_RG=$(jq -r '.SourceResourceGroup' "$STATE_FILE")
    
    # Step 4.1: Cosmos DB Migration
    echo ""
    echo -e "  ${YELLOW}┌─────────────────────────────────────────────────────────────────────────┐${NC}"
    echo -e "  ${YELLOW}│  Cosmos DB Migration: zava → workbench                                 │${NC}"
    echo -e "  ${YELLOW}└─────────────────────────────────────────────────────────────────────────┘${NC}"
    
    COSMOS_ACCOUNT=$(az cosmosdb list -g "$SOURCE_RG" --query "[0].name" -o tsv 2>/dev/null || echo "")
    
    if [ -n "$COSMOS_ACCOUNT" ]; then
        print_step "Found Cosmos DB account: $COSMOS_ACCOUNT"
        
        # Create new database
        if [ "$DRY_RUN" = true ]; then
            print_dry_run "Would create database: ${NEW_NAMES[CosmosDatabase]}"
        else
            az cosmosdb sql database create \
                --account-name "$COSMOS_ACCOUNT" \
                --resource-group "$SOURCE_RG" \
                --name "${NEW_NAMES[CosmosDatabase]}" 2>/dev/null || print_warn "Database may already exist"
            print_success "Created database: ${NEW_NAMES[CosmosDatabase]}"
        fi
        
        # Get partition key from old container
        PARTITION_KEY=$(az cosmosdb sql container show \
            --account-name "$COSMOS_ACCOUNT" \
            -g "$SOURCE_RG" \
            --database-name "${OLD_NAMES[CosmosDatabase]}" \
            --name "${OLD_NAMES[CosmosContainer]}" \
            --query "resource.partitionKey.paths[0]" -o tsv 2>/dev/null || echo "/id")
        
        print_info "Using partition key: $PARTITION_KEY"
        
        # Create new container
        if [ "$DRY_RUN" = true ]; then
            print_dry_run "Would create container: ${NEW_NAMES[CosmosContainer]}"
        else
            az cosmosdb sql container create \
                --account-name "$COSMOS_ACCOUNT" \
                --resource-group "$SOURCE_RG" \
                --database-name "${NEW_NAMES[CosmosDatabase]}" \
                --name "${NEW_NAMES[CosmosContainer]}" \
                --partition-key-path "$PARTITION_KEY" 2>/dev/null || print_warn "Container may already exist"
            print_success "Created container: ${NEW_NAMES[CosmosContainer]}"
        fi
        
        echo ""
        print_warn "Data copy must be done manually using Azure Data Factory or custom script."
    else
        print_warn "No Cosmos DB account found"
    fi
    
    # Step 4.2: Storage Migration
    echo ""
    echo -e "  ${YELLOW}┌─────────────────────────────────────────────────────────────────────────┐${NC}"
    echo -e "  ${YELLOW}│  Storage Migration: zava → workbench-data                              │${NC}"
    echo -e "  ${YELLOW}└─────────────────────────────────────────────────────────────────────────┘${NC}"
    
    STORAGE_ACCOUNT=$(az storage account list -g "$SOURCE_RG" --query "[0].name" -o tsv 2>/dev/null || echo "")
    
    if [ -n "$STORAGE_ACCOUNT" ]; then
        print_step "Found Storage account: $STORAGE_ACCOUNT"
        
        CONN_STR=$(az storage account show-connection-string \
            --name "$STORAGE_ACCOUNT" -g "$SOURCE_RG" \
            --query connectionString -o tsv)
        
        if [ "$DRY_RUN" = true ]; then
            print_dry_run "Would create container: ${NEW_NAMES[StorageContainer]}"
        else
            az storage container create \
                --name "${NEW_NAMES[StorageContainer]}" \
                --connection-string "$CONN_STR" 2>/dev/null || print_warn "Container may already exist"
            print_success "Created container: ${NEW_NAMES[StorageContainer]}"
        fi
    fi
    
    # Update state
    jq '. + {"Phase4Complete": true}' "$STATE_FILE" > "${STATE_FILE}.tmp" && mv "${STATE_FILE}.tmp" "$STATE_FILE"
    
    echo ""
    echo -e "  ${YELLOW}To continue:${NC}"
    echo "    ./migrate-azure-resources.sh --phase 5 --environment $ENVIRONMENT"
    echo ""
fi

# ═══════════════════════════════════════════════════════════════════════════════
# PHASE 5: Cleanup (Destructive)
# ═══════════════════════════════════════════════════════════════════════════════

if [ "$PHASE" -eq 5 ]; then
    print_phase "PHASE 5: Cleanup Old Deployments"
    echo "─────────────────────────────────────────────────────────────────────────────"
    print_info "This phase removes old deployments after migration is validated."
    print_info "STATUS: ⚠️  DESTRUCTIVE - Requires explicit confirmation for each deletion"
    echo ""
    
    echo -e "  ${RED}╔═══════════════════════════════════════════════════════════════════════╗${NC}"
    echo -e "  ${RED}║  ⚠️  WARNING: This phase DELETES resources                            ║${NC}"
    echo -e "  ${RED}║                                                                       ║${NC}"
    echo -e "  ${RED}║  Only proceed if:                                                     ║${NC}"
    echo -e "  ${RED}║  1. Application is running successfully with new deployments         ║${NC}"
    echo -e "  ${RED}║  2. All tests have passed                                             ║${NC}"
    echo -e "  ${RED}║  3. You have verified the new configuration is in production         ║${NC}"
    echo -e "  ${RED}╚═══════════════════════════════════════════════════════════════════════╝${NC}"
    echo ""
    
    if ! confirm_step "Have you validated the migration and are ready to delete old deployments?"; then
        print_info "Cleanup cancelled. Run Phase 5 again when ready."
        exit 0
    fi
    
    AOAI_RESOURCE=$(jq -r '.AOAIResource' "$STATE_FILE")
    SOURCE_RG=$(jq -r '.SourceResourceGroup' "$STATE_FILE")
    
    # Delete old GPT deployment
    echo ""
    echo -e "  ${YELLOW}Deleting old deployment: ${OLD_NAMES[GptDeployment]}${NC}"
    
    if confirm_step "Delete deployment '${OLD_NAMES[GptDeployment]}'?"; then
        if [ "$DRY_RUN" = true ]; then
            print_dry_run "Would delete: ${OLD_NAMES[GptDeployment]}"
        else
            az cognitiveservices account deployment delete \
                --name "$AOAI_RESOURCE" \
                --resource-group "$SOURCE_RG" \
                --deployment-name "${OLD_NAMES[GptDeployment]}" 2>/dev/null && \
                print_success "Deleted: ${OLD_NAMES[GptDeployment]}" || \
                print_warn "Failed to delete (may not exist)"
        fi
    else
        print_info "Skipped deletion of ${OLD_NAMES[GptDeployment]}"
    fi
    
    # Delete old Phi-4 deployment
    echo ""
    echo -e "  ${YELLOW}Deleting old deployment: ${OLD_NAMES[Phi4Deployment]}${NC}"
    
    if confirm_step "Delete deployment '${OLD_NAMES[Phi4Deployment]}'?"; then
        if [ "$DRY_RUN" = true ]; then
            print_dry_run "Would delete: ${OLD_NAMES[Phi4Deployment]}"
        else
            az cognitiveservices account deployment delete \
                --name "$AOAI_RESOURCE" \
                --resource-group "$SOURCE_RG" \
                --deployment-name "${OLD_NAMES[Phi4Deployment]}" 2>/dev/null && \
                print_success "Deleted: ${OLD_NAMES[Phi4Deployment]}" || \
                print_warn "Failed to delete (may not exist)"
        fi
    else
        print_info "Skipped deletion of ${OLD_NAMES[Phi4Deployment]}"
    fi
    
    # Final verification
    echo ""
    print_step "Final deployment list:"
    az cognitiveservices account deployment list \
        -n "$AOAI_RESOURCE" -g "$SOURCE_RG" \
        --query "[].{Name:name, Model:properties.model.name, Status:properties.provisioningState}" \
        -o table
    
    # Update state
    jq '. + {"Phase5Complete": true, "MigrationComplete": true, "CompletedAt": "'"$(date '+%Y-%m-%d %H:%M:%S')"'"}' "$STATE_FILE" > "${STATE_FILE}.tmp" && mv "${STATE_FILE}.tmp" "$STATE_FILE"
    
    echo ""
    echo -e "${GREEN}═══════════════════════════════════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}  ✅ MIGRATION COMPLETE${NC}"
    echo -e "${GREEN}═══════════════════════════════════════════════════════════════════════════════${NC}"
    echo ""
    echo "  Summary:"
    echo "    - GPT Deployment   : ${OLD_NAMES[GptDeployment]} → ${NEW_NAMES[GptDeployment]}"
    echo "    - Phi-4 Deployment : ${OLD_NAMES[Phi4Deployment]} → ${NEW_NAMES[Phi4Deployment]}"
    echo "    - Configuration    : Updated in .env.aew"
    echo ""
    echo -e "  ${YELLOW}Next steps:${NC}"
    echo "    1. Update env var names in code (optional, for AEW_ prefix)"
    echo "    2. Update Bicep/IaC templates"
    echo "    3. Update CI/CD pipelines"
    echo "    4. Update documentation"
    echo ""
fi
