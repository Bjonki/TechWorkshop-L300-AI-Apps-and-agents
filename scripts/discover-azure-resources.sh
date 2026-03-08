#!/bin/bash
#
# Azure Resource Discovery Script for Agentic Engineering Workbench Migration
#
# DESCRIPTION:
#   This script discovers existing Azure resources related to the TechWorkshop/Zava project
#   to prepare for migration to "Agentic Engineering Workbench" naming convention.
#
#   ⚠️  READ-ONLY: This script does NOT modify any Azure resources.
#
# USAGE:
#   chmod +x discover-azure-resources.sh
#   ./discover-azure-resources.sh
#   ./discover-azure-resources.sh --resource-group "my-rg"
#   ./discover-azure-resources.sh --subscription "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
#
# GENERATED: March 6, 2026
# PLATFORM: Agentic Engineering Workbench (AEW)
#

set -e

# ═══════════════════════════════════════════════════════════════════════════════
# Configuration - Modify these if needed
# ═══════════════════════════════════════════════════════════════════════════════

# Optional: Pre-set these values or pass as arguments
RESOURCE_GROUP_NAME=""
SUBSCRIPTION_ID=""

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --resource-group|-g)
            RESOURCE_GROUP_NAME="$2"
            shift 2
            ;;
        --subscription|-s)
            SUBSCRIPTION_ID="$2"
            shift 2
            ;;
        --help|-h)
            echo "Usage: $0 [--resource-group <name>] [--subscription <id>]"
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            exit 1
            ;;
    esac
done

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
WHITE='\033[1;37m'
GRAY='\033[0;37m'
NC='\033[0m' # No Color

# ═══════════════════════════════════════════════════════════════════════════════
# Helper Functions
# ═══════════════════════════════════════════════════════════════════════════════

print_header() {
    echo -e "${CYAN}═══════════════════════════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}  $1${NC}"
    echo -e "${CYAN}═══════════════════════════════════════════════════════════════════════════════${NC}"
}

print_step() {
    echo -e "${YELLOW}┌─────────────────────────────────────────────────────────────────────────────┐${NC}"
    echo -e "${YELLOW}│  $1${NC}"
    echo -e "${YELLOW}└─────────────────────────────────────────────────────────────────────────────┘${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${GRAY}$1${NC}"
}

# ═══════════════════════════════════════════════════════════════════════════════
# Main Script
# ═══════════════════════════════════════════════════════════════════════════════

echo ""
print_header "AZURE RESOURCE DISCOVERY - Agentic Engineering Workbench Migration"
echo -e "${GREEN}  Mode: READ-ONLY (no modifications)${NC}"
echo -e "${CYAN}═══════════════════════════════════════════════════════════════════════════════${NC}"
echo ""

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 1: Verify Azure CLI Installation and Login
# ═══════════════════════════════════════════════════════════════════════════════

print_step "STEP 1: Verifying Azure CLI Installation and Login"
echo ""

# Check if Azure CLI is installed
if ! command -v az &> /dev/null; then
    print_error "Azure CLI is not installed. Please install from: https://aka.ms/installazurecli"
    exit 1
fi

AZ_VERSION=$(az --version | head -n 1)
print_success "Azure CLI installed: $AZ_VERSION"

# Check if logged in by trying to get account info
if ! az account show &> /dev/null; then
    print_warning "Not logged in. Running 'az login'..."
    az login
fi

# Get current account details
ACCOUNT_NAME=$(az account show --query "name" -o tsv)
ACCOUNT_ID=$(az account show --query "id" -o tsv)
TENANT_ID=$(az account show --query "tenantId" -o tsv)
USER_NAME=$(az account show --query "user.name" -o tsv)

print_success "Logged in as: $USER_NAME"
echo ""

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 2: Show Current Subscription
# ═══════════════════════════════════════════════════════════════════════════════

print_step "STEP 2: Current Azure Subscription"
echo ""

# Set subscription if specified
if [[ -n "$SUBSCRIPTION_ID" ]]; then
    az account set --subscription "$SUBSCRIPTION_ID"
    ACCOUNT_NAME=$(az account show --query "name" -o tsv)
    ACCOUNT_ID=$(az account show --query "id" -o tsv)
fi

echo -e "  Subscription Name : ${WHITE}$ACCOUNT_NAME${NC}"
echo -e "  Subscription ID   : ${WHITE}$ACCOUNT_ID${NC}"
echo -e "  Tenant ID         : ${WHITE}$TENANT_ID${NC}"
echo -e "  State             : ${GREEN}Enabled${NC}"
echo ""

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 3: List Resource Groups
# ═══════════════════════════════════════════════════════════════════════════════

print_step "STEP 3: Resource Groups (filtered for project relevance)"
echo ""

# Search patterns that might match the project's resource groups
SEARCH_PATTERNS=("workshop" "zava" "l300" "tech" "ai-apps" "aew" "agentic")

print_info "Searching for resource groups matching project patterns..."
echo ""

# Array to store matched resource groups
declare -a MATCHED_RGS

if [[ -n "$RESOURCE_GROUP_NAME" ]]; then
    # User specified a resource group directly
    echo -e "${CYAN}Using specified resource group: $RESOURCE_GROUP_NAME${NC}"
    if az group show --name "$RESOURCE_GROUP_NAME" &> /dev/null; then
        MATCHED_RGS+=("$RESOURCE_GROUP_NAME")
    else
        print_error "Resource group '$RESOURCE_GROUP_NAME' not found"
    fi
else
    # Get all resource groups and filter
    ALL_RGS=$(az group list --query "[].name" -o tsv)
    
    for rg in $ALL_RGS; do
        rg_lower=$(echo "$rg" | tr '[:upper:]' '[:lower:]')
        for pattern in "${SEARCH_PATTERNS[@]}"; do
            if [[ "$rg_lower" == *"$pattern"* ]]; then
                MATCHED_RGS+=("$rg")
                break
            fi
        done
    done
    
    # If no matches, check tags
    if [[ ${#MATCHED_RGS[@]} -eq 0 ]]; then
        print_warning "No resource groups matched name patterns."
        print_info "Searching by tags (Project, Environment)..."
        
        TAGGED_RGS=$(az group list --query "[?tags.Project!=null || tags.Environment=='Lab'].name" -o tsv)
        for rg in $TAGGED_RGS; do
            MATCHED_RGS+=("$rg")
        done
    fi
    
    # Fallback: show all if still no matches
    if [[ ${#MATCHED_RGS[@]} -eq 0 ]]; then
        print_warning "No matching resource groups found. Showing all resource groups:"
        for rg in $ALL_RGS; do
            MATCHED_RGS+=("$rg")
        done
    fi
fi

echo -e "${CYAN}  Found ${#MATCHED_RGS[@]} resource group(s):${NC}"
echo ""
echo "  ┌────────────────────────────────────────────┬──────────────┬────────────────────────────┐"
echo "  │ Resource Group Name                        │ Location     │ Tags                       │"
echo "  ├────────────────────────────────────────────┼──────────────┼────────────────────────────┤"

for rg in "${MATCHED_RGS[@]}"; do
    LOCATION=$(az group show --name "$rg" --query "location" -o tsv 2>/dev/null || echo "unknown")
    PROJECT_TAG=$(az group show --name "$rg" --query "tags.Project" -o tsv 2>/dev/null || echo "")
    ENV_TAG=$(az group show --name "$rg" --query "tags.Environment" -o tsv 2>/dev/null || echo "")
    
    # Format columns (truncate/pad)
    NAME_COL=$(printf "%-42.42s" "$rg")
    LOC_COL=$(printf "%-12.12s" "$LOCATION")
    TAG_COL=$(printf "%-26.26s" "P:$PROJECT_TAG E:$ENV_TAG")
    
    echo "  │ $NAME_COL │ $LOC_COL │ $TAG_COL │"
done

echo "  └────────────────────────────────────────────┴──────────────┴────────────────────────────┘"
echo ""

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 4: List Cognitive Services / Azure OpenAI Accounts
# ═══════════════════════════════════════════════════════════════════════════════

print_step "STEP 4: Cognitive Services / Azure OpenAI Accounts"
echo ""

# Arrays to store account info
declare -a COG_ACCOUNTS
declare -a COG_ACCOUNT_NAMES
declare -a COG_ACCOUNT_RGS

for rg in "${MATCHED_RGS[@]}"; do
    print_info "  Scanning resource group: $rg"
    
    # List Cognitive Services accounts in this RG
    ACCOUNTS=$(az cognitiveservices account list --resource-group "$rg" --query "[].{name:name,kind:kind,location:location,endpoint:properties.endpoint}" -o json 2>/dev/null || echo "[]")
    
    if [[ "$ACCOUNTS" != "[]" ]]; then
        # Parse JSON and display
        ACCOUNT_COUNT=$(echo "$ACCOUNTS" | jq length)
        
        for i in $(seq 0 $((ACCOUNT_COUNT - 1))); do
            NAME=$(echo "$ACCOUNTS" | jq -r ".[$i].name")
            KIND=$(echo "$ACCOUNTS" | jq -r ".[$i].kind")
            LOCATION=$(echo "$ACCOUNTS" | jq -r ".[$i].location")
            ENDPOINT=$(echo "$ACCOUNTS" | jq -r ".[$i].endpoint")
            
            COG_ACCOUNT_NAMES+=("$NAME")
            COG_ACCOUNT_RGS+=("$rg")
            
            echo ""
            echo -e "  ${MAGENTA}┌─────────────────────────────────────────────────────────────────────────┐${NC}"
            printf "  ${MAGENTA}│${NC} %-71s ${MAGENTA}│${NC}\n" "$NAME"
            echo -e "  ${MAGENTA}├─────────────────────────────────────────────────────────────────────────┤${NC}"
            printf "  │  Kind           : %-52s │\n" "$KIND"
            printf "  │  Resource Group : %-52s │\n" "$rg"
            printf "  │  Location       : %-52s │\n" "$LOCATION"
            printf "  │  Endpoint       : %-52.52s │\n" "$ENDPOINT"
            echo -e "  ${MAGENTA}└─────────────────────────────────────────────────────────────────────────┘${NC}"
        done
    fi
done

# Fallback: search subscription-wide if nothing found
if [[ ${#COG_ACCOUNT_NAMES[@]} -eq 0 ]]; then
    print_warning "No Cognitive Services accounts found in matched resource groups."
    print_info "Searching subscription-wide for OpenAI/AIServices resources..."
    
    SUB_WIDE=$(az cognitiveservices account list --query "[?kind=='OpenAI' || kind=='AIServices'].{name:name,kind:kind,id:id,endpoint:properties.endpoint}" -o json 2>/dev/null || echo "[]")
    
    if [[ "$SUB_WIDE" != "[]" ]]; then
        ACCOUNT_COUNT=$(echo "$SUB_WIDE" | jq length)
        
        for i in $(seq 0 $((ACCOUNT_COUNT - 1))); do
            NAME=$(echo "$SUB_WIDE" | jq -r ".[$i].name")
            KIND=$(echo "$SUB_WIDE" | jq -r ".[$i].kind")
            ID=$(echo "$SUB_WIDE" | jq -r ".[$i].id")
            ENDPOINT=$(echo "$SUB_WIDE" | jq -r ".[$i].endpoint")
            
            # Extract RG from resource ID
            RG_FROM_ID=$(echo "$ID" | cut -d'/' -f5)
            
            COG_ACCOUNT_NAMES+=("$NAME")
            COG_ACCOUNT_RGS+=("$RG_FROM_ID")
            
            echo ""
            echo -e "  ${MAGENTA}┌─────────────────────────────────────────────────────────────────────────┐${NC}"
            printf "  ${MAGENTA}│${NC} %-71s ${MAGENTA}│${NC}\n" "$NAME"
            echo -e "  ${MAGENTA}├─────────────────────────────────────────────────────────────────────────┤${NC}"
            printf "  │  Kind           : %-52s │\n" "$KIND"
            printf "  │  Resource Group : %-52s │\n" "$RG_FROM_ID"
            printf "  │  Endpoint       : %-52.52s │\n" "$ENDPOINT"
            echo -e "  ${MAGENTA}└─────────────────────────────────────────────────────────────────────────┘${NC}"
        done
    fi
fi

echo ""
echo -e "${CYAN}  Found ${#COG_ACCOUNT_NAMES[@]} Cognitive Services account(s)${NC}"
echo ""

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 5: List Azure OpenAI Model Deployments
# ═══════════════════════════════════════════════════════════════════════════════

print_step "STEP 5: Azure OpenAI Model Deployments"
echo ""

TOTAL_DEPLOYMENTS=0

for i in "${!COG_ACCOUNT_NAMES[@]}"; do
    ACCOUNT_NAME="${COG_ACCOUNT_NAMES[$i]}"
    ACCOUNT_RG="${COG_ACCOUNT_RGS[$i]}"
    
    # Check if this is an OpenAI or AIServices account
    ACCOUNT_KIND=$(az cognitiveservices account show \
        --name "$ACCOUNT_NAME" \
        --resource-group "$ACCOUNT_RG" \
        --query "kind" -o tsv 2>/dev/null || echo "")
    
    if [[ "$ACCOUNT_KIND" == "OpenAI" || "$ACCOUNT_KIND" == "AIServices" ]]; then
        print_info "  Getting deployments for: $ACCOUNT_NAME"
        
        DEPLOYMENTS=$(az cognitiveservices account deployment list \
            --name "$ACCOUNT_NAME" \
            --resource-group "$ACCOUNT_RG" \
            -o json 2>/dev/null || echo "[]")
        
        if [[ "$DEPLOYMENTS" != "[]" ]]; then
            DEP_COUNT=$(echo "$DEPLOYMENTS" | jq length)
            TOTAL_DEPLOYMENTS=$((TOTAL_DEPLOYMENTS + DEP_COUNT))
            
            echo ""
            echo -e "  ${MAGENTA}Account: $ACCOUNT_NAME${NC}"
            echo "  ┌──────────────────────────┬────────────────────────────┬─────────┬──────────┬──────────┐"
            echo "  │ Deployment Name          │ Model                      │ Version │ Capacity │ Status   │"
            echo "  ├──────────────────────────┼────────────────────────────┼─────────┼──────────┼──────────┤"
            
            for j in $(seq 0 $((DEP_COUNT - 1))); do
                DEP_NAME=$(echo "$DEPLOYMENTS" | jq -r ".[$j].name")
                MODEL_NAME=$(echo "$DEPLOYMENTS" | jq -r ".[$j].properties.model.name")
                MODEL_VERSION=$(echo "$DEPLOYMENTS" | jq -r ".[$j].properties.model.version // \"--\"")
                CAPACITY=$(echo "$DEPLOYMENTS" | jq -r ".[$j].sku.capacity // \"--\"")
                STATUS=$(echo "$DEPLOYMENTS" | jq -r ".[$j].properties.provisioningState // \"--\"")
                
                # Format columns
                DEP_COL=$(printf "%-24.24s" "$DEP_NAME")
                MODEL_COL=$(printf "%-26.26s" "$MODEL_NAME")
                VER_COL=$(printf "%-7.7s" "$MODEL_VERSION")
                CAP_COL=$(printf "%-8s" "$CAPACITY")
                STAT_COL=$(printf "%-8.8s" "$STATUS")
                
                # Highlight deployments that may need renaming
                if [[ "$DEP_NAME" == "gpt-5-mini" || "$DEP_NAME" == "Phi-4" || "$DEP_NAME" != "$MODEL_NAME" ]]; then
                    echo -e "  │ ${YELLOW}$DEP_COL${NC} │ $MODEL_COL │ $VER_COL │ $CAP_COL │ $STAT_COL │"
                else
                    echo "  │ $DEP_COL │ $MODEL_COL │ $VER_COL │ $CAP_COL │ $STAT_COL │"
                fi
            done
            
            echo "  └──────────────────────────┴────────────────────────────┴─────────┴──────────┴──────────┘"
        fi
    fi
done

echo ""
if [[ $TOTAL_DEPLOYMENTS -eq 0 ]]; then
    print_warning "No model deployments found."
else
    echo -e "  💡 ${YELLOW}Yellow deployments may need renaming (deployment name ≠ model name)${NC}"
fi
echo ""

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 6: Additional Resources Summary
# ═══════════════════════════════════════════════════════════════════════════════

print_step "STEP 6: Additional Resources Summary"
echo ""

for rg in "${MATCHED_RGS[@]}"; do
    echo -e "${CYAN}  Resource Group: $rg${NC}"
    echo -e "${GRAY}  ─────────────────────────────────────────────────────────────────${NC}"
    
    # Get all resources grouped by type
    RESOURCES=$(az resource list --resource-group "$rg" --query "[].{name:name, type:type}" -o json 2>/dev/null || echo "[]")
    
    if [[ "$RESOURCES" != "[]" ]]; then
        # Get unique types
        TYPES=$(echo "$RESOURCES" | jq -r '.[].type' | sort | uniq)
        
        for TYPE in $TYPES; do
            # Clean up type name for display
            TYPE_DISPLAY=$(echo "$TYPE" | sed 's/Microsoft\.//' | sed 's/\// > /g')
            
            # Count resources of this type
            TYPE_COUNT=$(echo "$RESOURCES" | jq -r "[.[] | select(.type==\"$TYPE\")] | length")
            
            echo ""
            echo -e "    📦 ${WHITE}$TYPE_DISPLAY ($TYPE_COUNT)${NC}"
            
            # List resources of this type
            RES_NAMES=$(echo "$RESOURCES" | jq -r ".[] | select(.type==\"$TYPE\") | .name")
            
            for RES_NAME in $RES_NAMES; do
                # Check if resource name matches old naming patterns
                RES_LOWER=$(echo "$RES_NAME" | tr '[:upper:]' '[:lower:]')
                
                if [[ "$RES_LOWER" == *"zava"* || "$RES_LOWER" == *"cosu"* || "$RES_LOWER" == *"techworkshop"* ]]; then
                    echo -e "       ${YELLOW}⚠️  $RES_NAME${NC}"
                else
                    echo -e "       ${GRAY}• $RES_NAME${NC}"
                fi
            done
        done
    else
        echo -e "    ${GRAY}(no resources found)${NC}"
    fi
    echo ""
done

# ═══════════════════════════════════════════════════════════════════════════════
# Summary
# ═══════════════════════════════════════════════════════════════════════════════

echo ""
print_header "DISCOVERY SUMMARY"
echo ""
echo -e "  Subscription        : ${WHITE}$ACCOUNT_NAME${NC}"
echo -e "  Resource Groups     : ${WHITE}${#MATCHED_RGS[@]} found${NC}"
echo -e "  Cognitive Services  : ${WHITE}${#COG_ACCOUNT_NAMES[@]} account(s)${NC}"
echo -e "  Model Deployments   : ${WHITE}$TOTAL_DEPLOYMENTS deployment(s)${NC}"
echo ""

print_header "NEXT STEPS"
echo ""
echo "  1. Review AZURE-MIGRATION-PLAN.md for detailed migration steps"
echo "  2. Update .env file with current endpoint values"
echo "  3. Back up Cosmos DB data before any container renames"
echo "  4. Create new deployments BEFORE deleting old ones"
echo ""
echo -e "${CYAN}═══════════════════════════════════════════════════════════════════════════════${NC}"
echo ""

# ═══════════════════════════════════════════════════════════════════════════════
# Export Results to JSON
# ═══════════════════════════════════════════════════════════════════════════════

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EXPORT_FILE="$SCRIPT_DIR/azure-discovery-results.json"

# Build JSON output
cat > "$EXPORT_FILE" <<EOF
{
  "timestamp": "$(date -Iseconds)",
  "subscription": {
    "name": "$ACCOUNT_NAME",
    "id": "$ACCOUNT_ID"
  },
  "resourceGroups": $(printf '%s\n' "${MATCHED_RGS[@]}" | jq -R . | jq -s .),
  "cognitiveAccounts": $(printf '%s\n' "${COG_ACCOUNT_NAMES[@]}" | jq -R . | jq -s .),
  "totalDeployments": $TOTAL_DEPLOYMENTS
}
EOF

echo -e "${GREEN}📄 Results exported to: $EXPORT_FILE${NC}"
echo ""
