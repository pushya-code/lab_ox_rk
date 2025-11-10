$(document).ready(function(){
    $('#editParameterSaveBtn').hide();
    $('#deleteParameterBtn').on('click', function () {
        MODALUTIL.deleteConfirmModal(deleteParameterCallback);
    });
    $('.recordEditBtn').on('click', function(){
        $(this).hide();
        $('#editParameterSaveBtn').show();
    });
    $('#editParameterSaveBtn').on('click', function() {
        let isValid = true;
        $('#editParameterForm input[type="number"]').each(function () {
            const $input = $(this);
            const value = parseFloat($input.val());

            // If value is negative or not a number, reset to 0 and prevent save
            if (value < 0) {
                $input.val(0);
                isValid = false;
            }
        });
        JSUTIL.startSpinner();
        JSUTIL.callAJAXFormPost('editParameterForm', callbackAfterParameterCreateAndUpdate);
    });
    $('#newParameterItemBtn').on('click', function() {
        $('.newParameterItem[name="Id"]').val('');
        $('.newParameterItem[name="Type"]').select2('val', '');
        $('.newParameterItem[name="AppliesTo"]').select2('val', '');
        $('.newParameterItem[name="DisplayAs"]').select2('val', '');
        $('.newParameterItem[name="ResultType"]').select2('val', '');
        $('.newParameterItem[name="Procedure"]').val('');
        $('.newParameterItem[name="TestResult"]').attr('checked', false);
        $('#newParameterItemForm').trigger("reset");
        $('#newParameterItemPanel').show();
        $('#editTestParameterPanel').hide();
    });
    $("#allParameterItemTable").on('click', '.deleteLabParameterItem', function() {
        let currentId = $(this).attr('id');
        var getUrl = JSUTIL.getUrl('/lb/services/delete_parameter_item?id=' + currentId);
        JSUTIL.callAJAXGet(getUrl, afterSaveParameterItemHandle);
    });
    $("#allParameterItemTable").on('click', '.editParameterItemSelect', function() {
        let currentParameterItemId = $(this).attr('name');
        $.each(currentParameterItemList, function (i, val) {
            if(Number(currentParameterItemId) === val.id) {
                $('.newParameterItem[name="Name"]').val(val.name);
                $('.newParameterItem[name="Type"]').select2('val', val.type);
                $('.newParameterItem[name="AppliesTo"]').select2('val', val.appliesTo);
                $('.newParameterItem[name="Formula"]').val(val.formula);
                $('.newParameterItem[name="ColumnHeaders"]').val(val.columnHeaders);
                $('.newParameterItem[name="NumberOfReadings"]').val(val.numberOfReadings);
                $('.newParameterItem[name="HeaderLabel"]').val(val.headerLabel);
                $('.newParameterItem[name="DisplayAs"]').select2('val', val.displayAs);
                $('.newParameterItem[name="Sequence"]').val(val.sequence);
                $('.newParameterItem[name="NumberOfDecimals"]').val(val.numberOfDecimals);
                $('.newParameterItem[name="Options"]').val(val.options);
                $('.newParameterItem[name="Procedure"]').val(val.procedure);
                $('.newParameterItem[name="ItemGroup"]').val(val.itemGroup);
                $('.newParameterItem[name="DependsOn"]').val(val.dependsOn);
                $('.newParameterItem[name="DependsOnValue"]').val(val.dependsOnValue);
                $('.newParameterItem[name="ResultType"]').select2('val', val.resultType);
                if(val.testResult) {
                    $('.newParameterItem[name="TestResult"]').attr('checked', 'checked');
                }
                if(val.unit != '') {
                    $('.newParameterItem[name="Unit"]').select2('val', val.unit);
                }
                $('.newParameterItem[name="Id"]').val(val.id);
            }
        });
        $('#newParameterItemPanel').show();
        $('#editTestParameterPanel').hide();
    });
    $('#editParameter_addVariable').on('click', function() {
        $('#formulaVariableTable').empty();
        var innerHtml = '';
        $.each(currentParameterList, function(i, val) {
            innerHtml += '<tr>' +
                '<td class="itemNum"><a class="selectFormulaVariableBtn" href="javascript:void(0)">' + val.number + '</a></td>' +
                '<td>' + val.name + '</td>' +
                '</tr>';
        });
        $('#formulaVariableTable').append(innerHtml);
        $('#formulaVariableModal').modal('show');
        var div = $( "<div>" );
        div.promise().done(function() {
            $('.selectFormulaVariableBtn').on('click', function () {
                console.info('done')
                let varName = $(this).text();
                let currentFormula = $('.editParameterInput[name="Formula"]').val();
                currentFormula += '{' + varName + '}';
                $('.editParameterInput[name="Formula"]').val(currentFormula);
            });
        });
    });
    $('#editParameter_calculate').on('click', function() {
        let formulaText = $('.editParameterInput[name="Formula"]').val();
        console.info(formulaText);
        let formulaItems = [], regEx = /{([^}]+)}/g, text = '';
        while(text = regEx.exec(formulaText)) {
            formulaItems.push(text[1]);
        }
        $.each(formulaItems, function (i, val) {1
            formulaText = formulaText.replaceAll('{' + val + '}', 1);
        });
        console.info(formulaText)
        try {
            math.eval(formulaText);
            $('#editParameterFormulaError').hide();
            $('.editParameterInput[name="Formula"]').parent().removeClass('has-error');
            $('#editParameterItemSuccess').show();
        } catch (e) {
            $('#editParameterItemSuccess').hide();
            $('.editParameterInput[name="Formula"]').parent().addClass('has-error');
            $('#editParameterFormulaError').show();
        }
    });
}); 
function deleteParameterCallback() {
    if(currentParameterId != null && currentParameterId != '') {
        var postUrl = JSUTIL.getUrl('/lb/services/delete_parameter?id=' + currentParameterId);
        JSUTIL.callAJAXGet(postUrl, deleteParameterCompleteCallback);
    }
}
function deleteParameterCompleteCallback(response) {
    console.log(response);
    if(btnClicked === "deleteParameterSelect"){
        elementToDelete.remove();
    }else{
        location.reload();
    }
}