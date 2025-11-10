$(document).ready(function(){
    $('#saveParameterItemBtn').on('click', function () {
        var isValid = true;

        // Step 1: Validate all number fields to be non-negative
        $('.newParameterItem[type="number"]').each(function () {
            const $input = $(this);
            const value = parseFloat($input.val());

            if (isNaN(value) || value < 0) {
                $input.val(0); // Or show alert instead of resetting
                isValid = false;
            }
        });

        // Step 2: Continue building the object and saving
        var parameterObj = {};
        parameterObj['parameterItems'] = [];
        var pItemName = $('.newParameterItem[name="Name"]').val();

        if (pItemName) {
            var parameterItemObj = {};
            parameterItemObj['name'] = pItemName;
            parameterItemObj['description'] = $('.newParameterItem[name="Description"]').val();
            parameterItemObj['type'] = $('.newParameterItem[name="Type"]').val();
            parameterItemObj['appliesTo'] = $('.newParameterItem[name="AppliesTo"]').val();
            parameterItemObj['formula'] = $('.newParameterItem[name="Formula"]').val();
            parameterItemObj['numberOfReadings'] = $('.newParameterItem[name="NumberOfReadings"]').val();
            parameterItemObj['testResult'] = $('.newParameterItem[name="TestResult"]').is(':checked');
            parameterItemObj['columnHeaders'] = $('.newParameterItem[name="ColumnHeaders"]').val();
            parameterItemObj['headerLabel'] = $('.newParameterItem[name="HeaderLabel"]').val();
            parameterItemObj['displayAs'] = $('.newParameterItem[name="DisplayAs"]').val();
            parameterItemObj['sequence'] = $('.newParameterItem[name="Sequence"]').val();
            parameterItemObj['numberOfDecimals'] = $('.newParameterItem[name="NumberOfDecimals"]').val();
            parameterItemObj['options'] = $('.newParameterItem[name="Options"]').val();
            parameterItemObj['unit'] = $('.newParameterItem[name="Unit"]').val();
            parameterItemObj['procedure'] = $('.newParameterItem[name="Procedure"]').val();
            parameterItemObj['itemGroup'] = $('.newParameterItem[name="ItemGroup"]').val();
            parameterItemObj['dependsOn'] = $('.newParameterItem[name="DependsOn"]').val();
            parameterItemObj['dependsOnValue'] = $('.newParameterItem[name="DependsOnValue"]').val();
            parameterItemObj['resultType'] = $('.newParameterItem[name="ResultType"]').val();

            let recordId = $('.newParameterItem[name="Id"]').val();
            if (recordId) {
                parameterItemObj['id'] = recordId;
            }

            parameterObj['parameterItems'].push(parameterItemObj);
        }

        if (pItemName) {
            var postUrl = JSUTIL.getUrl('/lb/services/save_parameter_item?parameterId=' + currentParameterId);
            JSUTIL.callAJAXPost(postUrl, JSON.stringify(parameterObj), afterSaveParameterItemHandle, null);
        }
    });

    $('.closeLineItemBtn').on('click', function(){
        $('#newParameterItemPanel').hide();
        $('#editTestParameterPanel').show();
        $('.newParameterItem[name="TestResult"]').removeAttr('checked');
    });
    $('#newParameterItem_addVariable').on('click', function() {
        $('#formulaVariableTable').empty();
        var innerHtml = '';
        $.each(currentParameterItemList, function(i, val) {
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
                let currentFormula = $('.newParameterItem[name="Formula"]').val();
                currentFormula += '{' + varName + '}';
                $('.newParameterItem[name="Formula"]').val(currentFormula);
            });
        });
    });
    $('#newParameterItem_calculate').on('click', function() {
        let formulaText = $('.newParameterItem[name="Formula"]').val();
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
            $('#newParameterItemFormulaError').hide();
            $('.newParameterItem[name="Formula"]').parent().removeClass('has-error');
            $('#newParameterItemFormulaSuccess').show();
        } catch (e) {
            $('#newParameterItemFormulaSuccess').hide();
            $('.newParameterItem[name="Formula"]').parent().addClass('has-error');
            $('#newParameterItemFormulaError').show();
        }
    });
})
function afterSaveParameterItemHandle(response) {
    console.log(response);
    JSUTIL.startSpinner();
    $('#newParameterItemPanel').hide();
    $('#editTestParameterPanel').show();
    var getUrl = JSUTIL.getUrl('/lb/services/parameter_items?id=' + currentParameterId);
    JSUTIL.callAJAXGet(getUrl, getParameterItemsCallback);
    $('#newParameterItemPanel').hide();
    $('.newParameterItem[name="Id"]').val('');
    $('.newParameterItem[name="Type"]').select2('val', '');
    $('.newParameterItem[name="AppliesTo"]').select2('val', '');
    $('.newParameterItem[name="DisplayAs"]').select2('val', '');
    $('.newParameterItem[name="ResultType"]').select2('val', '');
    $('.newParameterItem[name="Procedure"]').val('');
    $('.newParameterItem[name="TestResult"]').attr('checked', false);
    $('#newParameterItemForm').trigger("reset");
}
