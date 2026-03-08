<#
.SYNOPSIS
    Non-Destructive Azure Migration Script for Agentic Engineering Workbench
    
.DESCRIPTION
    Migrates Azure resources to the new AEW naming convention using a 
    create-new-and-switch strategy to minimize downtime and risk.
    
    STRATEGY:
    - Create new resources alongside old ones
    - Update configuration to use new resources
    - Validate functionality
    - Only delete old resources after explicit confirmation
    
.PARAMETER Phase
    Which phase to execute (1-5). Run phases sequentially with validation between each.
    
.PARAMETER Environment
    Target environment: dev, stg, or prod
    
.PARAMETER ResourceGroupName
    Current resource group name containing resources to migrate
    
.PARAMETER DryRun
    Show what would happen without making changes
    
.EXAMPLE
    .\migrate-azure-resources.ps1 -Phase 1 -Environment dev -ResourceGroupName "my-rg"
    .\migrate-azure-resources.ps1 -Phase 2 -Environment dev -DryRun
    
.NOTES
    Generated: March 6, 2026
    Platform: Agentic Engineering Workbench (AEW)
    
    ⚠️  IMPORTANT: Run discovery script first to understand current state:
        .\discover-azure-resources.ps1
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)]
    [ValidateRange(1, 5)]
    [int]$Phase,
    
    [Parameter(Mandatory=$true)]
    [ValidateSet("dev", "stg", "prod")]
    [string]$Environment,
    
    [Parameter(Mandatory=$false)]
    [string]$ResourceGroupName = "",
    
    [Parameter(Mandatory=$false)]
    [string]$Location = "eastus",
    
    [Parameter(Mandatory=$false)]
    [switch]$DryRun,
    
    [Parameter(Mandatory=$false)]
    [switch]$SkipConfirmation
)

$ErrorActionPreference = "Stop"

# ═══════════════════════════════════════════════════════════════════════════════
# Configuration
# ═══════════════════════════════════════════════════════════════════════════════

# Generate unique suffix (use first 5 chars of subscription ID)
$subscriptionId = (az account show --query id -o tsv)
$UNIQUE_SUFFIX = $subscriptionId.Substring(0, 5).ToLower()

# New naming convention
$NEW_NAMES = @{
    ResourceGroup       = "rg-aew-$Environment-$Location"
    AIServices          = "aif-aew-$Environment-$UNIQUE_SUFFIX"
    AIProject           = "proj-aew-$Environment-$UNIQUE_SUFFIX"
    CosmosAccount       = "cosmos-aew-$Environment-$UNIQUE_SUFFIX"
    CosmosDatabase      = "workbench"
    CosmosContainer     = "catalog"
    StorageAccount      = "staew$Environment$UNIQUE_SUFFIX"
    StorageContainer    = "workbench-data"
    AppService          = "app-aew-$Environment-$UNIQUE_SUFFIX"
    AppServicePlan      = "asp-aew-$Environment-$UNIQUE_SUFFIX"
    ContainerRegistry   = "craew$Environment$UNIQUE_SUFFIX"
    LogAnalytics        = "log-aew-$Environment-$UNIQUE_SUFFIX"
    AppInsights         = "appi-aew-$Environment-$UNIQUE_SUFFIX"
    GptDeployment       = "gpt-4o-mini"
    EmbeddingDeployment = "text-embedding-3-large"
    Phi4Deployment      = "phi-4"
}

# Old names (populated from discovery or parameters)
$OLD_NAMES = @{
    GptDeployment       = "gpt-5-mini"
    Phi4Deployment      = "Phi-4"
    CosmosDatabase      = "zava"
    CosmosContainer     = "product_catalog"
    StorageContainer    = "zava"
}

# Colors and formatting
function Write-Phase { param($msg) Write-Host "`n$msg" -ForegroundColor Cyan }
function Write-Step { param($msg) Write-Host "  → $msg" -ForegroundColor White }
function Write-Success { param($msg) Write-Host "  ✓ $msg" -ForegroundColor Green }
function Write-Warn { param($msg) Write-Host "  ⚠️  $msg" -ForegroundColor Yellow }
function Write-Err { param($msg) Write-Host "  ❌ $msg" -ForegroundColor Red }
function Write-Info { param($msg) Write-Host "  ℹ️  $msg" -ForegroundColor Gray }
function Write-DryRun { param($msg) Write-Host "  [DRY RUN] $msg" -ForegroundColor Magenta }

function Confirm-Step {
    param([string]$Message)
    if ($SkipConfirmation) { return $true }
    
    $response = Read-Host "$Message (yes/no)"
    return $response -eq "yes"
}

function Invoke-AzCommand {
    param(
        [string]$Command,
        [string]$Description
    )
    
    Write-Step $Description
    
    if ($DryRun) {
        Write-DryRun "Would execute: $Command"
        return $null
    }
    
    try {
        $result = Invoke-Expression $Command
        Write-Success "Completed"
        return $result
    }
    catch {
        Write-Err "Failed: $_"
        throw
    }
}

# ═══════════════════════════════════════════════════════════════════════════════
# Header
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  AZURE MIGRATION - Agentic Engineering Workbench" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  Phase       : $Phase of 5" -ForegroundColor White
Write-Host "  Environment : $Environment" -ForegroundColor White
Write-Host "  Location    : $Location" -ForegroundColor White
Write-Host "  Dry Run     : $DryRun" -ForegroundColor White
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan

if ($DryRun) {
    Write-Host ""
    Write-Warn "DRY RUN MODE - No changes will be made"
}

# ═══════════════════════════════════════════════════════════════════════════════
# PHASE 1: Discovery and Preparation
# ═══════════════════════════════════════════════════════════════════════════════

if ($Phase -eq 1) {
    Write-Phase "PHASE 1: Discovery and Preparation"
    Write-Host "─────────────────────────────────────────────────────────────────────────────"
    Write-Info "This phase discovers existing resources and prepares for migration."
    Write-Info "STATUS: ✅ SAFE TO AUTOMATE - No changes made"
    Write-Host ""
    
    # Step 1.1: Verify Azure CLI login
    Write-Step "Verifying Azure CLI login..."
    $account = az account show 2>&1 | ConvertFrom-Json -ErrorAction SilentlyContinue
    if (-not $account) {
        Write-Warn "Not logged in. Please run 'az login' first."
        exit 1
    }
    Write-Success "Logged in as: $($account.user.name)"
    Write-Success "Subscription: $($account.name)"
    
    # Step 1.2: Find source resource group if not specified
    if (-not $ResourceGroupName) {
        Write-Step "Searching for project resource groups..."
        $groups = az group list --query "[?contains(name,'workshop') || contains(name,'zava') || contains(name,'l300') || contains(name,'ai')].name" -o tsv
        
        if ($groups) {
            Write-Host ""
            Write-Host "  Found candidate resource groups:" -ForegroundColor Yellow
            $i = 1
            $groupArray = $groups -split "`n"
            foreach ($g in $groupArray) {
                Write-Host "    [$i] $g"
                $i++
            }
            Write-Host ""
            $selection = Read-Host "  Enter number to select (or type name directly)"
            
            if ($selection -match '^\d+$') {
                $ResourceGroupName = $groupArray[$selection - 1]
            } else {
                $ResourceGroupName = $selection
            }
        }
    }
    
    if (-not $ResourceGroupName) {
        Write-Err "No resource group specified or found."
        exit 1
    }
    
    Write-Success "Using resource group: $ResourceGroupName"
    
    # Step 1.3: Discover existing resources
    Write-Step "Discovering existing resources..."
    
    # Find Azure OpenAI / Cognitive Services
    $cogAccounts = az cognitiveservices account list -g $ResourceGroupName --query "[?kind=='OpenAI' || kind=='AIServices']" 2>&1 | ConvertFrom-Json -ErrorAction SilentlyContinue
    
    if ($cogAccounts -and $cogAccounts.Count -gt 0) {
        $AOAI_RESOURCE = $cogAccounts[0].name
        Write-Success "Found Cognitive Services: $AOAI_RESOURCE"
        
        # Get deployments
        Write-Step "Listing model deployments..."
        $deployments = az cognitiveservices account deployment list -n $AOAI_RESOURCE -g $ResourceGroupName 2>&1 | ConvertFrom-Json -ErrorAction SilentlyContinue
        
        if ($deployments) {
            Write-Host ""
            Write-Host "  Current deployments:" -ForegroundColor Yellow
            foreach ($dep in $deployments) {
                $depName = $dep.name
                $modelName = $dep.properties.model.name
                $needsMigration = $depName -ne $modelName
                
                if ($needsMigration) {
                    Write-Host "    ⚠️  $depName → $modelName (needs migration)" -ForegroundColor Yellow
                } else {
                    Write-Host "    ✓ $depName (OK)" -ForegroundColor Green
                }
            }
        }
    } else {
        Write-Warn "No Cognitive Services accounts found"
    }
    
    # Find Cosmos DB
    $cosmosAccounts = az cosmosdb list -g $ResourceGroupName 2>&1 | ConvertFrom-Json -ErrorAction SilentlyContinue
    if ($cosmosAccounts -and $cosmosAccounts.Count -gt 0) {
        Write-Success "Found Cosmos DB: $($cosmosAccounts[0].name)"
    }
    
    # Find Storage
    $storageAccounts = az storage account list -g $ResourceGroupName 2>&1 | ConvertFrom-Json -ErrorAction SilentlyContinue
    if ($storageAccounts -and $storageAccounts.Count -gt 0) {
        Write-Success "Found Storage: $($storageAccounts[0].name)"
    }
    
    # Step 1.4: Show migration plan
    Write-Host ""
    Write-Host "─────────────────────────────────────────────────────────────────────────────"
    Write-Host "  MIGRATION PLAN SUMMARY" -ForegroundColor Cyan
    Write-Host "─────────────────────────────────────────────────────────────────────────────"
    Write-Host ""
    Write-Host "  New Resource Names:" -ForegroundColor White
    Write-Host "    Resource Group    : $($NEW_NAMES.ResourceGroup)"
    Write-Host "    AI Services       : $($NEW_NAMES.AIServices)"
    Write-Host "    GPT Deployment    : $($NEW_NAMES.GptDeployment)"
    Write-Host "    Cosmos Database   : $($NEW_NAMES.CosmosDatabase)"
    Write-Host "    Storage Container : $($NEW_NAMES.StorageContainer)"
    Write-Host ""
    
    # Save state for next phases
    $stateFile = Join-Path $PSScriptRoot "migration-state.json"
    $state = @{
        Timestamp = (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
        SourceResourceGroup = $ResourceGroupName
        Environment = $Environment
        Location = $Location
        AOAIResource = $AOAI_RESOURCE
        NewNames = $NEW_NAMES
        OldNames = $OLD_NAMES
        Phase1Complete = $true
    }
    $state | ConvertTo-Json -Depth 5 | Out-File $stateFile -Encoding UTF8
    
    Write-Success "State saved to: $stateFile"
    Write-Host ""
    Write-Host "─────────────────────────────────────────────────────────────────────────────"
    Write-Host "  NEXT STEPS" -ForegroundColor Cyan
    Write-Host "─────────────────────────────────────────────────────────────────────────────"
    Write-Host ""
    Write-Host "  ✅ Phase 1 complete. Review the plan above."
    Write-Host ""
    Write-Host "  To continue:" -ForegroundColor Yellow
    Write-Host "    .\migrate-azure-resources.ps1 -Phase 2 -Environment $Environment -ResourceGroupName '$ResourceGroupName'"
    Write-Host ""
}

# ═══════════════════════════════════════════════════════════════════════════════
# PHASE 2: Create New Model Deployments (Non-Destructive)
# ═══════════════════════════════════════════════════════════════════════════════

if ($Phase -eq 2) {
    Write-Phase "PHASE 2: Create New Model Deployments"
    Write-Host "─────────────────────────────────────────────────────────────────────────────"
    Write-Info "This phase creates NEW deployments alongside existing ones."
    Write-Info "STATUS: ✅ SAFE - Creates new resources, does not modify existing"
    Write-Host ""
    
    # Load state
    $stateFile = Join-Path $PSScriptRoot "migration-state.json"
    if (-not (Test-Path $stateFile)) {
        Write-Err "State file not found. Run Phase 1 first."
        exit 1
    }
    $state = Get-Content $stateFile | ConvertFrom-Json
    $AOAI_RESOURCE = $state.AOAIResource
    $SOURCE_RG = $state.SourceResourceGroup
    
    if (-not $AOAI_RESOURCE) {
        Write-Err "No Azure OpenAI resource found in state. Specify manually or re-run Phase 1."
        exit 1
    }
    
    Write-Step "Using Cognitive Services account: $AOAI_RESOURCE"
    Write-Step "Resource Group: $SOURCE_RG"
    
    # Step 2.1: Get existing deployment details for reference
    Write-Step "Getting existing deployment configurations..."
    
    $existingDeployments = az cognitiveservices account deployment list `
        -n $AOAI_RESOURCE `
        -g $SOURCE_RG `
        2>&1 | ConvertFrom-Json -ErrorAction SilentlyContinue
    
    # Step 2.2: Create new GPT deployment
    Write-Host ""
    Write-Host "  ┌─────────────────────────────────────────────────────────────────────────┐" -ForegroundColor Yellow
    Write-Host "  │  Creating NEW GPT Deployment                                           │" -ForegroundColor Yellow
    Write-Host "  │  Old: gpt-5-mini  →  New: gpt-4o-mini                                  │" -ForegroundColor Yellow
    Write-Host "  └─────────────────────────────────────────────────────────────────────────┘" -ForegroundColor Yellow
    
    # Find existing GPT deployment to get model info
    $gptDep = $existingDeployments | Where-Object { $_.name -eq $OLD_NAMES.GptDeployment }
    
    if (-not $gptDep) {
        Write-Warn "Existing deployment '$($OLD_NAMES.GptDeployment)' not found. Using defaults."
        $gptModel = "gpt-4o-mini"
        $gptVersion = "2024-07-18"
        $gptCapacity = 10
    } else {
        $gptModel = $gptDep.properties.model.name
        $gptVersion = $gptDep.properties.model.version
        $gptCapacity = $gptDep.sku.capacity
        Write-Info "Source deployment: model=$gptModel, version=$gptVersion, capacity=$gptCapacity"
    }
    
    # Check if new deployment already exists
    $existingNew = $existingDeployments | Where-Object { $_.name -eq $NEW_NAMES.GptDeployment }
    if ($existingNew) {
        Write-Warn "Deployment '$($NEW_NAMES.GptDeployment)' already exists. Skipping creation."
    } else {
        $cmd = @"
az cognitiveservices account deployment create ``
    --name $AOAI_RESOURCE ``
    --resource-group $SOURCE_RG ``
    --deployment-name $($NEW_NAMES.GptDeployment) ``
    --model-name $gptModel ``
    --model-version $gptVersion ``
    --model-format OpenAI ``
    --sku-capacity $gptCapacity ``
    --sku-name Standard
"@
        
        if ($DryRun) {
            Write-DryRun "Would execute:"
            Write-Host $cmd -ForegroundColor Gray
        } else {
            if (-not $SkipConfirmation) {
                Write-Host ""
                Write-Host "  Command to execute:" -ForegroundColor Gray
                Write-Host $cmd -ForegroundColor Gray
                Write-Host ""
                if (-not (Confirm-Step "Create GPT deployment '$($NEW_NAMES.GptDeployment)'?")) {
                    Write-Warn "Skipped GPT deployment creation"
                } else {
                    Invoke-Expression $cmd
                    Write-Success "Created deployment: $($NEW_NAMES.GptDeployment)"
                }
            } else {
                Invoke-Expression $cmd
                Write-Success "Created deployment: $($NEW_NAMES.GptDeployment)"
            }
        }
    }
    
    # Step 2.3: Create new Phi-4 deployment (lowercase)
    Write-Host ""
    Write-Host "  ┌─────────────────────────────────────────────────────────────────────────┐" -ForegroundColor Yellow
    Write-Host "  │  Creating NEW Phi-4 Deployment                                         │" -ForegroundColor Yellow
    Write-Host "  │  Old: Phi-4  →  New: phi-4                                             │" -ForegroundColor Yellow
    Write-Host "  └─────────────────────────────────────────────────────────────────────────┘" -ForegroundColor Yellow
    
    $phi4Dep = $existingDeployments | Where-Object { $_.name -eq $OLD_NAMES.Phi4Deployment }
    
    if (-not $phi4Dep) {
        Write-Warn "Existing deployment '$($OLD_NAMES.Phi4Deployment)' not found. Skipping."
    } else {
        $phi4Model = $phi4Dep.properties.model.name
        $phi4Version = $phi4Dep.properties.model.version
        $phi4Capacity = $phi4Dep.sku.capacity
        
        $existingNewPhi4 = $existingDeployments | Where-Object { $_.name -eq $NEW_NAMES.Phi4Deployment }
        if ($existingNewPhi4) {
            Write-Warn "Deployment '$($NEW_NAMES.Phi4Deployment)' already exists. Skipping."
        } else {
            $cmd = @"
az cognitiveservices account deployment create ``
    --name $AOAI_RESOURCE ``
    --resource-group $SOURCE_RG ``
    --deployment-name $($NEW_NAMES.Phi4Deployment) ``
    --model-name $phi4Model ``
    --model-version $phi4Version ``
    --model-format OpenAI ``
    --sku-capacity $phi4Capacity ``
    --sku-name Standard
"@
            
            if ($DryRun) {
                Write-DryRun "Would execute:"
                Write-Host $cmd -ForegroundColor Gray
            } else {
                if (-not $SkipConfirmation) {
                    if (-not (Confirm-Step "Create Phi-4 deployment '$($NEW_NAMES.Phi4Deployment)'?")) {
                        Write-Warn "Skipped Phi-4 deployment creation"
                    } else {
                        Invoke-Expression $cmd
                        Write-Success "Created deployment: $($NEW_NAMES.Phi4Deployment)"
                    }
                } else {
                    Invoke-Expression $cmd
                    Write-Success "Created deployment: $($NEW_NAMES.Phi4Deployment)"
                }
            }
        }
    }
    
    # Step 2.4: List all deployments to verify
    Write-Host ""
    Write-Step "Verifying deployments..."
    
    $allDeployments = az cognitiveservices account deployment list `
        -n $AOAI_RESOURCE `
        -g $SOURCE_RG `
        --query "[].{Name:name, Model:properties.model.name, Status:properties.provisioningState}" `
        -o table
    
    Write-Host ""
    Write-Host $allDeployments
    
    # Update state
    $state.Phase2Complete = $true
    $state | ConvertTo-Json -Depth 5 | Out-File $stateFile -Encoding UTF8
    
    Write-Host ""
    Write-Host "─────────────────────────────────────────────────────────────────────────────"
    Write-Host "  ⏸️  VALIDATION CHECKPOINT" -ForegroundColor Magenta
    Write-Host "─────────────────────────────────────────────────────────────────────────────"
    Write-Host ""
    Write-Host "  Before proceeding to Phase 3, verify:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  1. New deployments are in 'Succeeded' state"
    Write-Host "  2. Test new deployments with a simple API call:"
    Write-Host ""
    Write-Host "     curl `$ENDPOINT/openai/deployments/$($NEW_NAMES.GptDeployment)/chat/completions \\" -ForegroundColor Gray
    Write-Host '       -H "api-key: $API_KEY" \' -ForegroundColor Gray
    Write-Host '       -H "Content-Type: application/json" \' -ForegroundColor Gray
    Write-Host '       -d ''{"messages":[{"role":"user","content":"Hello"}]}''' -ForegroundColor Gray
    Write-Host ""
    Write-Host "  To continue:" -ForegroundColor Yellow
    Write-Host "    .\migrate-azure-resources.ps1 -Phase 3 -Environment $Environment -ResourceGroupName '$ResourceGroupName'"
    Write-Host ""
}

# ═══════════════════════════════════════════════════════════════════════════════
# PHASE 3: Update Configuration (Non-Destructive)
# ═══════════════════════════════════════════════════════════════════════════════

if ($Phase -eq 3) {
    Write-Phase "PHASE 3: Update Configuration"
    Write-Host "─────────────────────────────────────────────────────────────────────────────"
    Write-Info "This phase generates new .env configuration pointing to new resources."
    Write-Info "STATUS: ✅ SAFE - Generates new config file, preserves original"
    Write-Host ""
    
    # Load state
    $stateFile = Join-Path $PSScriptRoot "migration-state.json"
    if (-not (Test-Path $stateFile)) {
        Write-Err "State file not found. Run Phase 1 first."
        exit 1
    }
    $state = Get-Content $stateFile | ConvertFrom-Json
    
    # Step 3.1: Get endpoint from Azure OpenAI resource
    Write-Step "Getting Azure OpenAI endpoint..."
    
    $endpoint = az cognitiveservices account show `
        -n $state.AOAIResource `
        -g $state.SourceResourceGroup `
        --query "properties.endpoint" -o tsv
    
    Write-Success "Endpoint: $endpoint"
    
    # Step 3.2: Generate new .env file
    $srcDir = Split-Path -Parent $PSScriptRoot
    $envSamplePath = Join-Path $srcDir "src\env_sample.txt"
    $newEnvPath = Join-Path $srcDir "src\.env.aew"
    
    Write-Step "Generating new environment configuration..."
    
    $newEnvContent = @"
# ═══════════════════════════════════════════════════════════════════════════════
# Agentic Engineering Workbench (AEW) Configuration
# Generated: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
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

# For future migration to AEW_ prefix (add compatibility layer first):
# AEW_FOUNDRY_ENDPOINT=""
# AEW_FOUNDRY_KEY=""
# AEW_FOUNDRY_API_VERSION=""

# ═══════════════════════════════════════════════════════════════════════════════
# Azure OpenAI - GPT (MIGRATED)
# ═══════════════════════════════════════════════════════════════════════════════
# OLD: gpt_deployment="gpt-5-mini"
# NEW: Using model name as deployment name
gpt_endpoint="$endpoint"
gpt_deployment="$($NEW_NAMES.GptDeployment)"
gpt_api_key="<FILL_IN_OR_USE_MANAGED_IDENTITY>"
gpt_api_version="2025-01-01-preview"

# ═══════════════════════════════════════════════════════════════════════════════
# Azure OpenAI - Embeddings (UNCHANGED - already using model name)
# ═══════════════════════════════════════════════════════════════════════════════
embedding_endpoint="$endpoint"
embedding_deployment="text-embedding-3-large"
embedding_api_key="<FILL_IN_OR_USE_MANAGED_IDENTITY>"
embedding_api_version="2025-01-01-preview"

# ═══════════════════════════════════════════════════════════════════════════════
# Azure OpenAI - Phi-4 (MIGRATED)
# ═══════════════════════════════════════════════════════════════════════════════
# OLD: phi_4_deployment="Phi-4"
# NEW: Lowercase for consistency
phi_4_endpoint="$endpoint"
phi_4_deployment="$($NEW_NAMES.Phi4Deployment)"
phi_4_api_key="<FILL_IN_OR_USE_MANAGED_IDENTITY>"
phi_4_api_version="2024-05-01-preview"

# ═══════════════════════════════════════════════════════════════════════════════
# Storage Account
# ═══════════════════════════════════════════════════════════════════════════════
blob_connection_string="<FILL_IN_FROM_AZURE_PORTAL>"
storage_account_name="<FILL_IN>"
storage_container_name="zava"
# Future: storage_container_name="workbench-data"

# ═══════════════════════════════════════════════════════════════════════════════
# Cosmos DB
# ═══════════════════════════════════════════════════════════════════════════════
COSMOS_ENDPOINT="<FILL_IN_FROM_AZURE_PORTAL>"
COSMOS_KEY="<FILL_IN_OR_USE_MANAGED_IDENTITY>"
DATABASE_NAME="zava"
CONTAINER_NAME="product_catalog"
# Future after data migration:
# DATABASE_NAME="workbench"
# CONTAINER_NAME="catalog"

# ═══════════════════════════════════════════════════════════════════════════════
# Application Insights
# ═══════════════════════════════════════════════════════════════════════════════
APPLICATIONINSIGHTS_CONNECTION_STRING="<FILL_IN_FROM_AZURE_PORTAL>"

# ═══════════════════════════════════════════════════════════════════════════════
# MCP Server
# ═══════════════════════════════════════════════════════════════════════════════
MCP_SERVER_URL="http://localhost:8000/mcp-inventory/sse"

# ═══════════════════════════════════════════════════════════════════════════════
# Agent IDs (Foundry Registration)
# Keep stable - changing requires re-registration in Foundry
# ═══════════════════════════════════════════════════════════════════════════════
customer_loyalty="customer-loyalty"
inventory_agent="inventory-agent"
interior_designer="interior-designer"
cora="cora"
cart_manager="cart-manager"
handoff_service="handoff-service"
"@

    if ($DryRun) {
        Write-DryRun "Would create: $newEnvPath"
        Write-Host ""
        Write-Host "  Preview of .env.aew:" -ForegroundColor Gray
        Write-Host "  ─────────────────────────────────────────────────────────────────" -ForegroundColor Gray
        $newEnvContent.Split("`n") | Select-Object -First 30 | ForEach-Object { Write-Host "  $_" -ForegroundColor Gray }
        Write-Host "  ... (truncated)" -ForegroundColor Gray
    } else {
        $newEnvContent | Out-File $newEnvPath -Encoding UTF8
        Write-Success "Created: $newEnvPath"
    }
    
    # Update state
    $state.Phase3Complete = $true
    $state.NewEnvPath = $newEnvPath
    $state | ConvertTo-Json -Depth 5 | Out-File $stateFile -Encoding UTF8
    
    Write-Host ""
    Write-Host "─────────────────────────────────────────────────────────────────────────────"
    Write-Host "  ⏸️  MANUAL ACTION REQUIRED" -ForegroundColor Magenta
    Write-Host "─────────────────────────────────────────────────────────────────────────────"
    Write-Host ""
    Write-Host "  1. Review the generated file:" -ForegroundColor Yellow
    Write-Host "     $newEnvPath"
    Write-Host ""
    Write-Host "  2. Fill in the <FILL_IN_*> placeholders with actual values"
    Write-Host ""
    Write-Host "  3. Test with the new config:" -ForegroundColor Yellow
    Write-Host "     cd src"
    Write-Host "     Copy-Item .env .env.backup"
    Write-Host "     Copy-Item .env.aew .env"
    Write-Host "     python -c `"from utils.env_utils import load_env_vars; print(load_env_vars())`""
    Write-Host ""
    Write-Host "  4. Start the application and verify it works"
    Write-Host ""
    Write-Host "  5. If issues, restore backup:" -ForegroundColor Yellow
    Write-Host "     Copy-Item .env.backup .env"
    Write-Host ""
    Write-Host "  To continue (after validation):" -ForegroundColor Yellow
    Write-Host "    .\migrate-azure-resources.ps1 -Phase 4 -Environment $Environment -ResourceGroupName '$ResourceGroupName'"
    Write-Host ""
}

# ═══════════════════════════════════════════════════════════════════════════════
# PHASE 4: Data Migration (Cosmos DB, Storage) - Optional
# ═══════════════════════════════════════════════════════════════════════════════

if ($Phase -eq 4) {
    Write-Phase "PHASE 4: Data Migration (Optional)"
    Write-Host "─────────────────────────────────────────────────────────────────────────────"
    Write-Info "This phase migrates data to new containers/databases."
    Write-Info "STATUS: ⚠️  REQUIRES MANUAL CONFIRMATION - Modifies data"
    Write-Host ""
    
    Write-Warn "Data migration is OPTIONAL and can be done later."
    Write-Warn "The application will work with old container/database names."
    Write-Host ""
    
    if (-not (Confirm-Step "Do you want to proceed with data migration?")) {
        Write-Info "Skipping data migration. You can run Phase 4 later."
        Write-Host ""
        Write-Host "  To continue to cleanup phase:" -ForegroundColor Yellow
        Write-Host "    .\migrate-azure-resources.ps1 -Phase 5 -Environment $Environment -ResourceGroupName '$ResourceGroupName'"
        exit 0
    }
    
    # Load state
    $stateFile = Join-Path $PSScriptRoot "migration-state.json"
    $state = Get-Content $stateFile | ConvertFrom-Json
    $SOURCE_RG = $state.SourceResourceGroup
    
    # Step 4.1: Cosmos DB Database Migration
    Write-Host ""
    Write-Host "  ┌─────────────────────────────────────────────────────────────────────────┐" -ForegroundColor Yellow
    Write-Host "  │  Cosmos DB Migration: zava → workbench                                 │" -ForegroundColor Yellow
    Write-Host "  └─────────────────────────────────────────────────────────────────────────┘" -ForegroundColor Yellow
    
    # Find Cosmos account
    $cosmosAccount = az cosmosdb list -g $SOURCE_RG --query "[0].name" -o tsv
    
    if ($cosmosAccount) {
        Write-Step "Found Cosmos DB account: $cosmosAccount"
        
        # Create new database
        Write-Step "Creating new database '$($NEW_NAMES.CosmosDatabase)'..."
        
        $cmd = @"
az cosmosdb sql database create ``
    --account-name $cosmosAccount ``
    --resource-group $SOURCE_RG ``
    --name $($NEW_NAMES.CosmosDatabase)
"@
        
        if ($DryRun) {
            Write-DryRun "Would execute: $cmd"
        } else {
            # Check if exists
            $existingDb = az cosmosdb sql database show `
                --account-name $cosmosAccount `
                -g $SOURCE_RG `
                --name $NEW_NAMES.CosmosDatabase `
                2>&1
            
            if ($LASTEXITCODE -eq 0) {
                Write-Warn "Database '$($NEW_NAMES.CosmosDatabase)' already exists"
            } else {
                Invoke-Expression $cmd
                Write-Success "Created database: $($NEW_NAMES.CosmosDatabase)"
            }
        }
        
        # Create new container
        Write-Step "Creating new container '$($NEW_NAMES.CosmosContainer)'..."
        
        # Get partition key from old container
        $oldContainerInfo = az cosmosdb sql container show `
            --account-name $cosmosAccount `
            -g $SOURCE_RG `
            --database-name $OLD_NAMES.CosmosDatabase `
            --name $OLD_NAMES.CosmosContainer `
            2>&1 | ConvertFrom-Json -ErrorAction SilentlyContinue
        
        if ($oldContainerInfo) {
            $partitionKey = $oldContainerInfo.resource.partitionKey.paths[0]
            Write-Info "Using partition key: $partitionKey"
            
            $cmd = @"
az cosmosdb sql container create ``
    --account-name $cosmosAccount ``
    --resource-group $SOURCE_RG ``
    --database-name $($NEW_NAMES.CosmosDatabase) ``
    --name $($NEW_NAMES.CosmosContainer) ``
    --partition-key-path "$partitionKey"
"@
            
            if ($DryRun) {
                Write-DryRun "Would execute: $cmd"
            } else {
                Invoke-Expression $cmd
                Write-Success "Created container: $($NEW_NAMES.CosmosContainer)"
            }
        }
        
        Write-Host ""
        Write-Warn "Data copy must be done manually using Azure Data Factory or custom script."
        Write-Host "  See: https://learn.microsoft.com/azure/cosmos-db/how-to-move-data-between-containers"
        Write-Host ""
    } else {
        Write-Warn "No Cosmos DB account found in resource group"
    }
    
    # Step 4.2: Storage Container Migration
    Write-Host ""
    Write-Host "  ┌─────────────────────────────────────────────────────────────────────────┐" -ForegroundColor Yellow
    Write-Host "  │  Storage Migration: zava → workbench-data                              │" -ForegroundColor Yellow
    Write-Host "  └─────────────────────────────────────────────────────────────────────────┘" -ForegroundColor Yellow
    
    $storageAccount = az storage account list -g $SOURCE_RG --query "[0].name" -o tsv
    
    if ($storageAccount) {
        Write-Step "Found Storage account: $storageAccount"
        
        # Get connection string
        $connStr = az storage account show-connection-string `
            --name $storageAccount `
            -g $SOURCE_RG `
            --query connectionString -o tsv
        
        # Create new container
        $cmd = @"
az storage container create ``
    --name $($NEW_NAMES.StorageContainer) ``
    --connection-string "$connStr"
"@
        
        if ($DryRun) {
            Write-DryRun "Would execute: az storage container create --name $($NEW_NAMES.StorageContainer) ..."
        } else {
            # Check if exists
            $existingContainer = az storage container exists `
                --name $NEW_NAMES.StorageContainer `
                --connection-string $connStr `
                --query exists -o tsv
            
            if ($existingContainer -eq "true") {
                Write-Warn "Container '$($NEW_NAMES.StorageContainer)' already exists"
            } else {
                Invoke-Expression $cmd
                Write-Success "Created container: $($NEW_NAMES.StorageContainer)"
            }
        }
        
        Write-Host ""
        Write-Warn "Blob copy command (run manually if needed):"
        Write-Host ""
        Write-Host "  az storage blob copy start-batch \" -ForegroundColor Gray
        Write-Host "    --source-container '$($OLD_NAMES.StorageContainer)' \" -ForegroundColor Gray
        Write-Host "    --destination-container '$($NEW_NAMES.StorageContainer)' \" -ForegroundColor Gray
        Write-Host "    --connection-string `"`$connStr`"" -ForegroundColor Gray
        Write-Host ""
    }
    
    # Update state
    $state.Phase4Complete = $true
    $state | ConvertTo-Json -Depth 5 | Out-File $stateFile -Encoding UTF8
    
    Write-Host ""
    Write-Host "─────────────────────────────────────────────────────────────────────────────"
    Write-Host "  To continue:" -ForegroundColor Yellow
    Write-Host "    .\migrate-azure-resources.ps1 -Phase 5 -Environment $Environment -ResourceGroupName '$ResourceGroupName'"
    Write-Host ""
}

# ═══════════════════════════════════════════════════════════════════════════════
# PHASE 5: Cleanup Old Deployments (Destructive - Requires Confirmation)
# ═══════════════════════════════════════════════════════════════════════════════

if ($Phase -eq 5) {
    Write-Phase "PHASE 5: Cleanup Old Deployments"
    Write-Host "─────────────────────────────────────────────────────────────────────────────"
    Write-Info "This phase removes old deployments after migration is validated."
    Write-Info "STATUS: ⚠️  DESTRUCTIVE - Requires explicit confirmation for each deletion"
    Write-Host ""
    
    Write-Host "  ╔═══════════════════════════════════════════════════════════════════════╗" -ForegroundColor Red
    Write-Host "  ║  ⚠️  WARNING: This phase DELETES resources                            ║" -ForegroundColor Red
    Write-Host "  ║                                                                       ║" -ForegroundColor Red
    Write-Host "  ║  Only proceed if:                                                     ║" -ForegroundColor Red
    Write-Host "  ║  1. Application is running successfully with new deployments         ║" -ForegroundColor Red
    Write-Host "  ║  2. All tests have passed                                             ║" -ForegroundColor Red
    Write-Host "  ║  3. You have verified the new configuration is in production         ║" -ForegroundColor Red
    Write-Host "  ╚═══════════════════════════════════════════════════════════════════════╝" -ForegroundColor Red
    Write-Host ""
    
    if (-not (Confirm-Step "Have you validated the migration and are ready to delete old deployments?")) {
        Write-Info "Cleanup cancelled. Run Phase 5 again when ready."
        exit 0
    }
    
    # Load state
    $stateFile = Join-Path $PSScriptRoot "migration-state.json"
    $state = Get-Content $stateFile | ConvertFrom-Json
    $AOAI_RESOURCE = $state.AOAIResource
    $SOURCE_RG = $state.SourceResourceGroup
    
    # Step 5.1: Delete old GPT deployment
    Write-Host ""
    Write-Host "  Deleting old deployment: $($OLD_NAMES.GptDeployment)" -ForegroundColor Yellow
    
    if (Confirm-Step "Delete deployment '$($OLD_NAMES.GptDeployment)'?") {
        $cmd = @"
az cognitiveservices account deployment delete ``
    --name $AOAI_RESOURCE ``
    --resource-group $SOURCE_RG ``
    --deployment-name $($OLD_NAMES.GptDeployment)
"@
        
        if ($DryRun) {
            Write-DryRun "Would execute: $cmd"
        } else {
            try {
                Invoke-Expression $cmd
                Write-Success "Deleted: $($OLD_NAMES.GptDeployment)"
            }
            catch {
                Write-Warn "Failed to delete (may not exist): $($OLD_NAMES.GptDeployment)"
            }
        }
    } else {
        Write-Info "Skipped deletion of $($OLD_NAMES.GptDeployment)"
    }
    
    # Step 5.2: Delete old Phi-4 deployment
    Write-Host ""
    Write-Host "  Deleting old deployment: $($OLD_NAMES.Phi4Deployment)" -ForegroundColor Yellow
    
    if (Confirm-Step "Delete deployment '$($OLD_NAMES.Phi4Deployment)'?") {
        $cmd = @"
az cognitiveservices account deployment delete ``
    --name $AOAI_RESOURCE ``
    --resource-group $SOURCE_RG ``
    --deployment-name $($OLD_NAMES.Phi4Deployment)
"@
        
        if ($DryRun) {
            Write-DryRun "Would execute: $cmd"
        } else {
            try {
                Invoke-Expression $cmd
                Write-Success "Deleted: $($OLD_NAMES.Phi4Deployment)"
            }
            catch {
                Write-Warn "Failed to delete (may not exist): $($OLD_NAMES.Phi4Deployment)"
            }
        }
    } else {
        Write-Info "Skipped deletion of $($OLD_NAMES.Phi4Deployment)"
    }
    
    # Step 5.3: Final verification
    Write-Host ""
    Write-Step "Final deployment list:"
    
    az cognitiveservices account deployment list `
        -n $AOAI_RESOURCE `
        -g $SOURCE_RG `
        --query "[].{Name:name, Model:properties.model.name, Status:properties.provisioningState}" `
        -o table
    
    # Update state
    $state.Phase5Complete = $true
    $state.MigrationComplete = $true
    $state.CompletedAt = (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
    $state | ConvertTo-Json -Depth 5 | Out-File $stateFile -Encoding UTF8
    
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    Write-Host "  ✅ MIGRATION COMPLETE" -ForegroundColor Green
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    Write-Host ""
    Write-Host "  Summary:" -ForegroundColor White
    Write-Host "    - GPT Deployment   : $($OLD_NAMES.GptDeployment) → $($NEW_NAMES.GptDeployment)"
    Write-Host "    - Phi-4 Deployment : $($OLD_NAMES.Phi4Deployment) → $($NEW_NAMES.Phi4Deployment)"
    Write-Host "    - Configuration    : Updated in .env.aew"
    Write-Host ""
    Write-Host "  Next steps:" -ForegroundColor Yellow
    Write-Host "    1. Update env var names in code (optional, for AEW_ prefix)"
    Write-Host "    2. Update Bicep/IaC templates"
    Write-Host "    3. Update CI/CD pipelines"
    Write-Host "    4. Update documentation"
    Write-Host ""
}
